import { test } from "node:test";
import assert from "node:assert/strict";
import { hasSignedInFlag } from "./signed-in-flag.ts";

test("each environment reads only its own flag", () => {
  assert.equal(hasSignedInFlag("a=b; vy_signed_in=1", "deliver.vyavasth.in"), true);
  assert.equal(hasSignedInFlag("vy_signed_in_dev=1", "dev.deliver.vyavasth.in"), true);
  assert.equal(hasSignedInFlag("vy_signed_in_dev=1", "deliver.vyavasth.in"), false);
  assert.equal(hasSignedInFlag("vy_signed_in=", "deliver.vyavasth.in"), false);
  assert.equal(hasSignedInFlag("", "localhost"), false);
});
