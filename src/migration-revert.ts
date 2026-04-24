import "dotenv/config";
import dataSource from "./data-source";

async function run() {
  await dataSource.initialize();
  try {
    await dataSource.undoLastMigration();
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

run()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
