/** MPL-2.0; diagnóstico limitado do gate oficial, sem I/O ou decisão de aceite. */
export function summarizeVerificationFailure(name,run,report){
  const out={stage:name,status:run.status,error:run.error?.message??null,stdoutTail:String(run.stdout??'').slice(-3000),stderrTail:String(run.stderr??'').slice(-1500)};
  if(name==='tests'&&report&&typeof report==='object'){
    const suites=Array.isArray(report.testResults)?report.testResults:[],failures=[];
    for(const suite of suites)for(const test of Array.isArray(suite.assertionResults)?suite.assertionResults:[]){
      if(test.status!=='failed'||failures.length>=8)continue;
      failures.push({name:String(test.fullName??test.title??'').slice(0,240),message:String(Array.isArray(test.failureMessages)?test.failureMessages[0]??'':'').slice(0,700)});
    }
    out.tests={success:report.success===true,total:report.numTotalTests,passed:report.numPassedTests,failed:report.numFailedTests,pending:report.numPendingTests,failures};
  }
  return out;
}

