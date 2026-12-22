#!/usr/bin/env python3
"""
Headless Chromium Desktop (1440x900) & Mobile (390x844) Live Production Audit
Uses global Python Playwright + /usr/bin/google-chrome so package.json stays 100% lean.
"""

from __future__ import annotations

import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4179
URL = f"http://127.0.0.1:{PORT}"


def wait_for_server(url: str, timeout_s: float = 12.0) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.5) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.2)
    raise RuntimeError(f"Timed out waiting for vite preview at {url}")


def main() -> None:
    preview = subprocess.Popen(
        ["npx", "vite", "preview", "--host", "127.0.0.1", "--port", str(PORT)],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_for_server(URL)
        console_errors: list[str] = []
        page_errors: list[str] = []

        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path="/usr/bin/google-chrome",
                args=["--no-sandbox", "--disable-setuid-sandbox"],
            )

            for name, width, height in [("Desktop", 1440, 900), ("Mobile", 390, 844)]:
                ctx = browser.new_context(viewport={"width": width, "height": height})
                page = ctx.new_page()
                page.on(
                    "console",
                    lambda msg, n=name: console_errors.append(f"[{n}] {msg.text}")
                    if msg.type == "error"
                    else None,
                )
                page.on(
                    "pageerror",
                    lambda err, n=name: page_errors.append(f"[{n}] {err}"),
                )

                page.goto(URL, wait_until="networkidle")

                for tab_id in ["theory", "rapid", "atlas", "practice"]:
                    page.click(f"#nav-tab-{tab_id}")
                    page.wait_for_timeout(150)

                    metrics = page.evaluate(
                        """() => {
                        const scrollWidth = document.documentElement.scrollWidth;
                        const innerWidth = window.innerWidth;
                        const nestedButtons = document.querySelectorAll('button button').length;
                        const imgs = Array.from(document.querySelectorAll('img'));
                        const brokenImgs = imgs
                          .filter((im) => !im.complete || im.naturalWidth === 0)
                          .map((im) => im.getAttribute('src'));
                        const h1Count = document.querySelectorAll('h1').length;
                        return { scrollWidth, innerWidth, nestedButtons, brokenImgs, h1Count };
                    }"""
                    )

                    assert metrics["scrollWidth"] <= metrics["innerWidth"], (
                        f"[{name}/{tab_id}] Horizontal overflow: "
                        f"scrollWidth={metrics['scrollWidth']} > innerWidth={metrics['innerWidth']}"
                    )
                    assert metrics["nestedButtons"] == 0, (
                        f"[{name}/{tab_id}] Found {metrics['nestedButtons']} nested <button> tags"
                    )
                    assert metrics["brokenImgs"] == [], (
                        f"[{name}/{tab_id}] Broken images: {metrics['brokenImgs']}"
                    )
                    assert metrics["h1Count"] == 1, (
                        f"[{name}/{tab_id}] Expected 1 <h1>, found {metrics['h1Count']}"
                    )

                ctx.close()

            browser.close()

        assert console_errors == [], f"Console errors: {console_errors}"
        assert page_errors == [], f"Page errors: {page_errors}"
        print(
            "HEADLESS CHROMIUM AUDIT PASSED: Desktop (1440x900) & Mobile (390x844) "
            "-- 0 console errors, 0 nested buttons, 0 broken images, 0px overflow!"
        )
    finally:
        preview.terminate()
        preview.wait(timeout=5)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"AUDIT FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
