import { mergeTests } from "@playwright/test";

import { expect, test } from "./fixtures/auth";
import { test as exerciseTest } from "./fixtures/exercise";

const testWithExercise = mergeTests(test, exerciseTest);

testWithExercise("shows an error when muscle groups fail to load, and recovers on retry", async ({ page, exercise }) => {
  await page.route("**/api/muscle-groups", route =>
    route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ error: true }) }),
  );

  await page.goto("/app/lesson-demo/exercise-hook-demo");

  await expect(page.getByText("Couldn't load your exercises")).toBeVisible();
  await expect(page.getByText(exercise.name, { exact: true })).toHaveCount(0);

  await page.unroute("**/api/muscle-groups");

  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByText(exercise.name, { exact: true })).toBeVisible();
  await expect(page.getByText("Couldn't load your exercises")).toHaveCount(0);
});
