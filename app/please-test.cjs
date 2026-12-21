// “Please” (MSWSG-WORD-0004): positive, negative, and exception cases for routine requests.
const assert=require('node:assert/strict'),review=require('./engine'),db=require('./inventory'),P=require('./profiles');
const ID='MSWSG-WORD-0004';
const hits=(text,opts={})=>review(text,db,opts).findings.filter(f=>f.id===ID);
let count=0;const check=(text,expected,opts)=>{assert.equal(hits(text,opts).length,expected,'expected '+expected+' in '+JSON.stringify(text));count++};
// Positive: routine requests, including verbs that the earlier eight-verb list missed.
for(const t of ['Please open Settings.','Please type a name.','Please confirm the booking.','Please send an e-mail to the team.','1. Please review the summary.',
 '- Please note the ID.','> Please contact support.','To continue, please provide a name.','Save the file. Please close the window.','Could you please forward the report?',
 'For details please contact your admin.','Please don’t share this link.','Please carefully read the terms.','PLEASE READ THE TERMS.','Open Settings, please.',
 '| Step | Action |\n|---|---|\n| One | Please archive the item. |'])check(t,1);
check('Please type a name. Please confirm the booking.',2);
check('Please type a name.',1,{team:false});
// Negative: no request, or “please” used as a verb.
for(const t of ['Type a name.','Designs that please customers sell well.','Arrange the tiles as you please.','The team was eager to please.','Colors that delight, please, and engage.',
 'The aim is to please the reader.','The results were pleasing to see.','If you want to please send flowers.','Would you like a copy? Yes, please.'])check(t,0);
// Exception: inconvenience, product errors, code, and protected names.
for(const t of ['Please wait while the update finishes.','Please try again later.','Please try the upload again.','Please be patient.','Please allow 10 minutes for setup.','Please excuse the interruption.',
 'Sorry, the file didn’t open. Please send it again.','Your session timed out. Please sign in.','The upload failed. Please select another file.','We apologize for the outage. Please contact support.',
 'Run `please type a name`.','~~~\nPlease type a name.\n~~~'])check(t,0);
check('Please Confirm is the name of the button.',0,{protectedTerms:['Please Confirm']});
// The finding covers only the word, so the location is exact.
const [f]=hits('To continue, please provide a name.');
assert.equal(f.before,'please');assert.equal(f.column,14);assert.equal(f.severity,'Suggestion');count++;
console.log(count+' “please” scenarios passed');
