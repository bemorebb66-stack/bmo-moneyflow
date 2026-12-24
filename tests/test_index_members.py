import unittest
from unittest.mock import patch

import fetch_data
from fetch_data import load_index_members, read_blackrock_holdings


def members(count):
    return {f"T{i}": f"Company {i}" for i in range(count)}


class IndexMembersTests(unittest.TestCase):
    def test_fresh_list_is_used_and_saved(self):
        saved = {}
        result = load_index_members("Nasdaq 100", lambda: members(101), 90, saved)
        self.assertEqual(len(result), 101)
        self.assertEqual(len(saved["Nasdaq 100"]["members"]), 101)

    def test_blocked_source_uses_the_last_good_list(self):
        saved = {"Nasdaq 100": {"as_of": "2026-12-22", "members": members(101)}}

        def blocked():
            raise OSError("429 Client Error")

        result = load_index_members("Nasdaq 100", blocked, 90, saved)
        self.assertEqual(len(result), 101)
        self.assertEqual(saved["Nasdaq 100"]["as_of"], "2026-12-22")

    def test_short_list_does_not_replace_the_last_good_list(self):
        saved = {"Nasdaq 100": {"as_of": "2026-12-22", "members": members(101)}}
        result = load_index_members("Nasdaq 100", lambda: members(12), 90, saved)
        self.assertEqual(len(result), 101)
        self.assertEqual(len(saved["Nasdaq 100"]["members"]), 101)

    def test_stops_when_no_list_is_available(self):
        with self.assertRaises(RuntimeError):
            load_index_members("Nasdaq 100", lambda: {}, 90, {})

    def test_holdings_exclude_cash_and_futures(self):
        def row(*values):
            cells = "".join(
                f"<ss:Cell><ss:Data>{value}</ss:Data></ss:Cell>" for value in values
            )
            return f"<ss:Row>{cells}</ss:Row>"

        body = "".join([
            row("Ticker", "Name", "Asset Class", "Weight (%)"),
            row("AAPL", "APPLE", "Equity", "7.5"),
            row("USD", "USD CASH", "Cash", "0.1"),
            row("HWBH7", "MICRO E-MINI", "Futures", "0"),
        ])
        xml = (
            '<ss:Workbook xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'
            f"<ss:Worksheet/><ss:Worksheet><ss:Table>{body}</ss:Table></ss:Worksheet>"
            "</ss:Workbook>"
        )

        class Response:
            content = xml.encode()

            def raise_for_status(self):
                pass

        with patch.object(fetch_data.requests, "get", return_value=Response()):
            self.assertEqual(read_blackrock_holdings("x", limit=0), {"AAPL": "APPLE"})


if __name__ == "__main__":
    unittest.main()
