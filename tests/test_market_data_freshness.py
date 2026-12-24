import unittest
from datetime import datetime, timezone
from unittest.mock import patch

import pandas as pd

from fetch_data import (
    download_prices,
    is_session_final,
    refresh_market_caps,
    select_complete_market_date,
)


class MarketDataFreshnessTests(unittest.TestCase):
    def build_prices(self):
        dates = pd.to_datetime(["2026-07-24", "2026-07-27", "2026-07-28"])
        columns = pd.MultiIndex.from_product(
            [["AAA", "BBB", "CCC", "DDD"], ["Close", "Volume"]]
        )
        prices = pd.DataFrame(index=dates, columns=columns, dtype=float)
        for ticker in ["AAA", "BBB", "CCC", "DDD"]:
            prices.loc[dates[:2], (ticker, "Close")] = [10, 11]
            prices.loc[dates[:2], (ticker, "Volume")] = [100, 110]
        prices.loc[dates[2], ("AAA", "Close")] = 12
        prices.loc[dates[2], ("AAA", "Volume")] = 120
        return prices

    def test_ignores_a_partially_populated_latest_session(self):
        market_date, coverage = select_complete_market_date(
            self.build_prices(), ["AAA", "BBB", "CCC", "DDD"]
        )

        self.assertEqual(market_date, "2026-07-27")
        self.assertEqual(coverage["2026-07-28"], 1)

    def test_uses_latest_session_when_coverage_is_complete(self):
        prices = self.build_prices()
        latest = pd.Timestamp("2026-07-28")
        for ticker in ["BBB", "CCC", "DDD"]:
            prices.loc[latest, (ticker, "Close")] = 12
            prices.loc[latest, (ticker, "Volume")] = 120

        market_date, _ = select_complete_market_date(
            prices, ["AAA", "BBB", "CCC", "DDD"]
        )

        self.assertEqual(market_date, "2026-07-28")

    def test_ignores_a_fully_populated_session_that_is_still_trading(self):
        prices = self.build_prices()
        latest = pd.Timestamp("2026-07-28")
        for ticker in ["BBB", "CCC", "DDD"]:
            prices.loc[latest, (ticker, "Close")] = 12
            prices.loc[latest, (ticker, "Volume")] = 120
        symbols = ["AAA", "BBB", "CCC", "DDD"]

        midday = datetime(2026, 7, 28, 17, 29, tzinfo=timezone.utc)
        after_close = datetime(2026, 7, 28, 20, 30, tzinfo=timezone.utc)

        self.assertEqual(
            select_complete_market_date(prices, symbols, now=midday)[0], "2026-07-27"
        )
        self.assertEqual(
            select_complete_market_date(prices, symbols, now=after_close)[0],
            "2026-07-28",
        )

    def test_session_close_follows_new_york_winter_time(self):
        # 20:30 UTC는 여름에는 마감 후지만 겨울에는 15:30 장중이다.
        self.assertFalse(
            is_session_final(
                "2026-12-16", datetime(2026, 12, 16, 20, 30, tzinfo=timezone.utc)
            )
        )
        self.assertTrue(
            is_session_final(
                "2026-12-16", datetime(2026, 12, 17, 3, 29, tzinfo=timezone.utc)
            )
        )

    def test_market_caps_refresh_but_survive_missing_values(self):
        cache = {
            "NVDA": {"mcap": 4_718_977_351_680},
            "BRK-B": {"mcap": 1_095_000_000_000},
            "ZERO": {"mcap": 500},
        }
        directory = {
            "stocks": [
                {"ticker": "NVDA", "marketCap": 2_953_440_000_000},
                {"ticker": "ZERO", "marketCap": 0},
            ]
        }

        refresh_market_caps(cache, directory)

        self.assertEqual(cache["NVDA"]["mcap"], 2_953_440_000_000)
        self.assertEqual(cache["BRK-B"]["mcap"], 1_095_000_000_000)
        self.assertEqual(cache["ZERO"]["mcap"], 500)

    def test_rate_limited_symbols_are_retried_without_losing_the_rest(self):
        full = self.build_prices()
        calls = []

        def fake_chunk(chunk):
            calls.append(list(chunk))
            frame = full[chunk].copy()
            if len(calls) == 1:
                frame["BBB"] = float("nan")
            return frame

        with patch("fetch_data.download_chunk", side_effect=fake_chunk), patch(
            "fetch_data.time.sleep"
        ):
            prices = download_prices(["AAA", "BBB", "CCC", "DDD"])

        self.assertEqual(calls, [["AAA", "BBB", "CCC", "DDD"], ["BBB"]])
        self.assertTrue(prices.columns.is_unique)
        self.assertEqual(prices["BBB"]["Close"].dropna().tolist(), [10, 11])
        self.assertEqual(prices["AAA"]["Close"].iloc[-1], 12)


if __name__ == "__main__":
    unittest.main()
