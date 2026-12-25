---
title: Why Korean VAT Is Off by One Won | One Million Totals Checked
description: We worked backwards from every total between 1 and 1,000,000 won. One in eleven cannot be matched exactly on a tax invoice, including 100,000 won.
date: 2026-12-26
cover: /blog/vat-one-won-difference-en.png
coverAlt: Chart showing that one in eleven totals cannot be matched by any supply price
relatedTools: vat-calculator, freelancer-tax-calculator
tags: VAT, tax invoice, Korea
sources: Korean Law Information Center · Value-Added Tax Act (Art. 29 and 30)|https://www.law.go.kr/법령/부가가치세법
---

You agree on "100,000 won including VAT" with a client in Korea and sit down to write the tax invoice. A supply price of 90,909 gives a total of 99,999. A supply price of 90,910 gives 100,001. You have not made a mistake. **If fractions of a won are dropped, no supply price adds up to exactly 100,000.**

To see how often this happens, we ran every total from 1 to 1,000,000 won through the formula behind our [Korea VAT Calculator](/en/vat-calculator).

## There are two ways to work backwards

| Method | Steps | For a 15,000 won total |
|---|---|---|
| Receipt | Round total × 100 ÷ 110 to get the supply price; the rest is VAT | 13,636 + 1,364 |
| Tax invoice | Set the supply price first; add 10% with fractions dropped | 13,637 + 1,363 |

Both add up to 15,000. The VAT Act says to multiply a VAT-inclusive amount by 100/110, but it does not say how to handle fractions of a won. That is why a card slip and a tax invoice can show supply prices one won apart.

## Results for one million totals

This compares the receipt method with the tax invoice method, dropping fractions.

| Result | Totals | Share |
|---|---:|---:|
| Both methods give the same supply price | 545,455 | 54.5% |
| Total matches, but the supply price differs by 1 won | 363,636 | 36.4% |
| No supply price produces this total | 90,909 | 9.1% |

The impossible totals are **11 won apart**: 10, 21, 32, 43 and so on. Each time the supply price rises by 10 won, VAT rises by 1, and the total jumps by 2.

Real prices are usually round thousands. Of the 1,000 prices from 1,000 to 1,000,000 won in steps of 1,000, 91 are impossible and 364 differ by a won. The first ten impossible ones are 1,000, 12,000, 23,000, 34,000, 45,000, 56,000, 67,000, 78,000, 89,000 and 100,000. **A price as common as 100,000 won is on the list.**

## Does rounding differently fix it?

| Fractions of a won | Impossible totals | Supply price off by 1 won |
|---|---:|---:|
| Dropped | 90,909 | 363,636 |
| Rounded | 90,909 | 0 |
| Rounded up | 90,910 | 363,636 |

Rounding always agrees with the receipt method. But it does not reduce the number of impossible totals; it only **moves them**. With rounding, 100,000 works, while 6,000, 17,000, 28,000, 39,000 and 50,000 do not. One in eleven remains whichever rule you use.

## Line items drift too

Take three lines with a supply price of 909 won each.

- VAT per line: 90 × 3 = **270 won**
- VAT on the combined 2,727: **272 won**

The 0.9 won dropped on each line adds up to 2 won. The gap grows with the number of lines, so if your figures differ from a client's system by a few won, first check whether it drops fractions per line or once on the total.

## What to do in practice

1. **Agree on the supply price.** "90,000 won plus VAT" has exactly one total, 99,000. Nothing needs to be worked backwards.
2. **If you must quote VAT-inclusive prices, pick multiples of 11.** 33,000, 55,000, 99,000 and 110,000 come out the same under every method.
3. **If you have already agreed on 100,000,** settle with the client whether to issue 99,999 or 100,001, or to write the VAT as 9,091. Check whether your invoicing software lets you edit the VAT amount.
4. **Do not adjust only one side's books.** If the recipient changes a won to make it fit, it stops matching the issuer. The amount on the issued invoice is the reference.

## Conditions

These figures come from running the same code as the Kitfolio VAT calculator on 26 December 2026. They cover standard 10% transactions only, not exempt or zero-rated items. The law was checked on 22 October 2026, when the calculator was built. Ask a tax professional about anything that affects a filing.
