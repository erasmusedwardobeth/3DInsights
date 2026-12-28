import { expect,test } from "@playwright/test";

test("simulation lab computes a response and exports data",async({page})=>{
 await page.goto("/simulations");
 await expect(page.getByRole("heading",{name:"Spring–mass–damper system"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Response over time"})).toBeVisible();
 await page.getByRole("button",{name:"Velocity"}).click();
 await expect(page.getByRole("img",{name:"v response chart over time"})).toBeVisible();
 const downloadPromise=page.waitForEvent("download");
 await page.getByRole("button",{name:"Export CSV"}).click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe("3dinsights-spring-mass-damper.csv");
});

test("local spatial projects persist research notes across reloads",async({page})=>{
 await page.goto("/projects");
 await page.getByPlaceholder("e.g. V8 engine study").fill("V8 engine study");
 await page.getByRole("button",{name:"Create project"}).click();
 await expect(page).toHaveURL(/\/projects\//);
 await expect(page.getByRole("heading",{name:"V8 engine study"})).toBeVisible();
 const notes=page.getByPlaceholder(/Record observations/);
 await notes.fill("Inspect the crankshaft, pistons and valve train.");
 await page.getByRole("button",{name:"Save"}).click();
 await expect(page.getByRole("status")).toContainText("Project saved in this browser.");
 await page.reload();
 await expect(page.getByPlaceholder(/Record observations/)).toHaveValue("Inspect the crankshaft, pistons and valve train.");
});

test("course catalogue connects learners to related spatial models",async({page})=>{
 await page.goto("/courses");
 await expect(page.getByRole("heading",{name:"Connect learning to 3D structures"})).toBeVisible();
 await expect(page.getByRole("link",{name:/V8 engine/})).toHaveAttribute("href",/models\?model=/);
});
