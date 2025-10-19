const fs = require("node:fs");

const setup = () => {
  const packageJson = fs.readFileSync("./package.json", "utf-8");
  const packageObj = JSON.parse(packageJson);

  delete packageObj.scripts;

  fs.writeFileSync("./dist/package.json", JSON.stringify(packageObj));
};

setup();
