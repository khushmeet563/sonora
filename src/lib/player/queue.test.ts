import assert from "node:assert/strict";
import { test } from "node:test";
import type { Track } from "../providers/types.ts";
import * as Q from "./queue.ts";

const t = (id: string): Track => ({ id, title: id, artist: "x", source: "local" });
const [a, b, c, d] = [t("a"), t("b"), t("c"), t("d")] as [Track, Track, Track, Track];
const ids = (q: Q.Queue) => q.tracks.map((x) => x.id).join("");
const zero = () => 0;

test("shuffle keeps the current track playing and loses nothing", () => {
  const q = Q.start([a, b, c, d], 2, true, zero);
  assert.equal(q.tracks[q.index], c);
  assert.equal([...ids(q)].sort().join(""), "abcd");
});

test("turning shuffle off restores the order at the current track", () => {
  const q = Q.turnShuffleOff({ ...Q.start([a, b, c, d], 2, true, zero), index: 1 });
  assert.equal(ids(q), "abcd");
  assert.notEqual(q.tracks[q.index], c);
});

test("the queue ends, or wraps with repeat all", () => {
  const q = Q.start([a, b], 1, false);
  assert.equal(Q.nextIndex(q, "off"), null);
  assert.equal(Q.nextIndex(q, "one"), null);
  assert.equal(Q.nextIndex(q, "all"), 0);
  assert.equal(Q.nextIndex(Q.emptyQueue, "all"), null);
});

test("play next goes right after the current track, also when shuffle is turned off", () => {
  assert.equal(ids(Q.insertNext(Q.start([a, b], 0, false), [d])), "adb");
  const shuffled = Q.insertNext(Q.start([a, b, c], 1, true, zero), [d]);
  assert.equal(shuffled.tracks[1], d);
  assert.equal(ids(Q.turnShuffleOff(shuffled)), "abdc");
});

test("adding to an empty queue points at the first track", () => {
  assert.equal(Q.append(Q.emptyQueue, [a, b]).index, 0);
  assert.equal(Q.insertNext(Q.emptyQueue, [a]).index, 0);
});

test("removing keeps the current track current", () => {
  const q = Q.start([a, b, c], 1, false);
  assert.equal(Q.removeAt(q, 0).index, 0);
  assert.equal(Q.removeAt(q, 2).index, 1);
  assert.equal(Q.removeAt(q, 1), q);
});

test("the same song twice stays two entries", () => {
  const q = Q.removeAt(Q.append(Q.start([a, b], 0, false), [a]), 2);
  assert.equal(ids(q), "ab");
});
