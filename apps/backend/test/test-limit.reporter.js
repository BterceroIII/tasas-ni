const MAX_TESTS_PER_MODULE = 10;

/** Fails the run when a module has too many unit tests: keep only the core ones. */
module.exports = class TestLimitReporter {
  onRunComplete(_contexts, { testResults }) {
    const totals = {};
    for (const { testFilePath, testResults: tests } of testResults) {
      const file = testFilePath.replaceAll('\\', '/');
      const module = /src\/(?:modules|commons)\/[^/]+/.exec(file)?.[0] ?? file;
      totals[module] = (totals[module] ?? 0) + tests.length;
    }

    for (const [module, total] of Object.entries(totals)) {
      if (total <= MAX_TESTS_PER_MODULE) continue;
      this.error = new Error(
        `${module} has ${total} unit tests, the maximum is ${MAX_TESTS_PER_MODULE}`,
      );
      console.error(`\n${this.error.message}`);
    }
  }

  // Jest exits with an error when a reporter returns one here.
  getLastError() {
    return this.error;
  }
};
