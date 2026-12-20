// Heading capitalization (MSWSG-RULE-0005): positive, negative, and exception cases for the title-case check.
const assert=require('node:assert/strict'),review=require('./engine'),db=require('./inventory'),P=require('./profiles'),Drafts=require('./drafts');
const ID='MSWSG-RULE-0005';
const flagged=(text,opts={})=>review(text,db,opts).findings.some(f=>f.id===ID);
let count=0;const check=(text,expected,opts)=>{assert.equal(flagged(text,opts),expected,(expected?'should flag: ':'should not flag: ')+JSON.stringify(text));count++};
// Positive: title case, including headings the earlier fixed noun list missed.
for(const h of ['# Configure Project Settings','# Book An Appointment','# Search The Catalog','# Book An Appointment Online','## Set Up Your Account',
 '### Before You Begin','# Getting Started With Contoso','# Use Microsoft Teams With Contoso','# Configure Network Security Groups','# Manage User Accounts',
 '# Sign In To The Portal','# Reset Your Password','# What Is New','Set Up Your Account\n==='])check(h,true);
check('# Book An Appointment',true,{profile:'Microsoft'});
// Negative: sentence case.
for(const h of ['# Configure project settings','# Book an appointment','## Set up your account','# Before you begin','# Search the employee directory',
 '# Release notes: Version 2.1','# Overview','Set up your account\n==='])check(h,false);
// Exception: product names, brands and the words that continue them, acronyms, mixed-case names, code, and bold UI labels.
for(const h of ['# Amazon EC2 Settings','# Install Windows Server on Azure','# Connect to Azure Virtual Machines','# Configure the API Gateway',
 '# Monitor Amazon EC2 Instances','# Troubleshoot Sign-In Errors','# Use PowerShell to deploy','# Configure `Save Settings` now','## Select **Save Settings**',
 '# Doc Style Lens','# Blue Oak Model License','# Copy files to Amazon S3'])check(h,false);
// Exception: a protected name in the team profile is never read as title case.
const profile={...P.defaults(db),name:'Test team',protectedTerms:['Contoso Booking Manager']};
assert.equal(P.run('# Use Contoso Booking Manager',db,{organizationProfile:profile}).findings.some(f=>f.id===ID),false);
assert.equal(P.run('# Open The Contoso Booking Manager Portal',db,{organizationProfile:profile}).findings.some(f=>f.id===ID),true);count+=2;
// Drafts keep the first word, brands and the words that continue them, and acronyms.
const draft=h=>Drafts.suggest({id:ID,before:h,change:'',origin:'Pattern'},h,{start:0,end:h.length})?.after;
assert.equal(draft('# Book An Appointment'),'# Book an appointment');
assert.equal(draft('# Use Microsoft Teams With Contoso'),'# Use Microsoft Teams with contoso');
assert.equal(draft('# Set Up Your Azure Virtual Machines'),'# Set up your Azure Virtual Machines');
assert.equal(draft('# Release Notes: Version Two Highlights'),'# Release notes: Version two highlights');count+=4;
console.log(count+' heading capitalization scenarios passed');
