---
title: JPG vs PNG vs WebP File Size | Measured on 4 Photos and a Screenshot
description: We saved the same images in three formats and measured them. Re-saved PNGs got bigger, and JPG quality 100 more than doubled an existing JPG.
date: 2026-12-26
cover: /blog/image-format-size-test-en.png
coverAlt: Bar chart of one coffee photo's file size in each format
relatedTools: image-optimizer, image-resizer-cropper
tags: images, web performance, work
sources: Google for Developers · WebP FAQ|https://developers.google.com/speed/webp/faq, RFC Editor · RFC 9649 WebP Image Format|https://www.rfc-editor.org/info/rfc9649/
---

"Save it as WebP" is common advice, but it rarely says how much smaller your own file will get. Photos and screenshots behave differently, and some settings make files larger. So we measured it.

## How we measured

- **Five images**: four openly available photos (a coffee cup, a cat, a motorcycle, a rocket launch) and one screenshot of the Kitfolio VAT calculator
- **Saving method**: Chromium's built-in image encoder, the same way our [Compress Image](/en/image-optimizer) tool works
- **Pixel dimensions stayed the same.** Only format and quality changed

## PNG originals saved in each format

| Image (pixels) | Original PNG | PNG re-saved | JPG quality 80 | WebP quality 80 |
|---|---:|---:|---:|---:|
| Coffee (600×400) | 466,706 | 594,831 | 47,757 | 38,422 |
| Cat (451×300) | 240,512 | 300,991 | 23,625 | 17,370 |
| Motorcycle (741×500) | 644,701 | 905,368 | 80,760 | 61,180 |
| Screenshot (1280×800) | 108,759 | 121,912 | 66,269 | 36,850 |

Sizes are in bytes. Three things stand out.

**Photos shrink to about a tenth just by switching to JPG or WebP.** The three photos came to 9.8 to 12.5% of the original at JPG 80, and 7.2 to 9.5% at WebP 80.

**Screenshots shrink less.** JPG 80 was 61% of the original and WebP 80 was 34%. PNG already handles flat color and text well. The gap between JPG and WebP is also widest here: WebP was 44% smaller than JPG.

**Saving a PNG as a PNG again made all four files bigger,** by 12 to 40%. PNG never discards quality, so the only difference is how hard the encoder works. Here the browser compressed less tightly than whatever made the originals. If you need to keep PNG, re-saving in a browser will not help.

## What a higher quality number costs

The coffee photo saved as JPG:

| JPG quality | Size | Compared with 80 |
|---:|---:|---:|
| 60 | 30,986 | 0.65× |
| 80 | 47,757 | 1× |
| 90 | 71,777 | 1.5× |
| 100 | 345,849 | 7.2× |

The step from 90 to 100 is the expensive one. The file grows almost five times, for a difference that is hard to see. **Choosing 100 "just in case" is usually a bad trade.**

## Be careful with files that are already JPG

The rocket photo starts as a 112,525-byte JPG.

| Re-saved as | Size | Compared with original |
|---|---:|---:|
| WebP 80 | 26,414 | 23% |
| JPG 80 | 35,145 | 31% |
| JPG 100 | 256,884 | 228% |
| PNG | 462,462 | 411% |

Turning a JPG into a PNG made it four times larger. Lost detail does not come back, and the file grows because it now stores the compression marks exactly. Google's WebP documentation likewise says that converting a lossy source to a lossless format typically makes it larger.

## Does saving repeatedly keep hurting quality?

We saved a photo as JPG 80, reopened that file, saved it again with the same setting, and repeated ten times. The coffee photo was 47,757 bytes after the first save and 47,645 after the tenth. Most of the error against the original appeared in the first save and grew only slightly after that.

This holds **only when nothing else changes**: no cropping, no resizing, same quality. Even then, the screenshot's error grew more than the photos' did. Cropping or resizing forces a fresh compression each time, so if you still have edits to make, start again from the original.

## Which one to choose

| Situation | Suggestion |
|---|---|
| Photos for a blog or shop | WebP 80, or JPG 80 if the site does not accept WebP |
| Screenshots with text | Save as WebP 90 and check the letter edges (this screenshot: 49,162 bytes, 45% of the original) |
| Logos with transparency | PNG or WebP. JPG cannot store transparency |
| A JPG that is already small | Compare before and after, and keep the original if it grew |
| Still far over a size limit | Reduce [pixel dimensions](/en/image-resizer-cropper) before lowering quality further |

## Limits of this test

Five images cannot stand for every photo. These are small, 451 to 1280 pixels wide, and ratios may differ for phone photos several thousand pixels wide. Encoders vary by browser, so Safari and Firefox will give somewhat different numbers. Measured on 26 December 2026 with Chromium 159.

Photo credits: scikit-image sample data (coffee by Rachel Michetti and cat by Stefan van der Walt, CC0; rocket by SpaceX, public domain) and the motorcycle photo from the same set.
