# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/shincanx/word-freq-top10-a35ba1/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/shincanx/word-freq-top10-a35ba1/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Entry for the [make.fun bounty](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636):
read lowercase words from `/input/<id>.in`, write the ten most frequent words
(count descending, ties lexicographically ascending) to `/output/<id>.out`.

`main.ts` is plain JavaScript for Node.js 22, standard library only. It scans the
input once as a Buffer, hashing each word's bytes into a custom open-addressing
table backed by typed arrays (full byte comparison on every hash hit, so words
that merely share a hash are never merged), then selects the top ten with a
partial insertion pass instead of sorting every distinct word.
