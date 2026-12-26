// What each check can miss, for the rule library. This text describes this app's patterns in engine.js and extended.js.
// It isn't Microsoft guidance, so it stays out of inventory.json. Each entry is [limit, ...problems that aren't flagged].
// rule-limits-test.cjs reviews every listed problem. If a check later catches one, the test fails so that the text is updated.
const RULE_LIMITS=(()=>{
 const R='MSWSG-RULE-',W='MSWSG-WORD-',O='ORG-',all={};
 const put=(prefix,digits,entries)=>{for(const [n,...entry] of entries)all[prefix+String(n).padStart(digits,'0')]=entry};
 put(R,4,[
 [1,'Checks only bulleted lists where every item starts with a common action verb, and either the first item starts with open, create, install, start, or sign, or an item contains “then.”','- Select a region.\n- Save the project.'],
 [2,'Flags only a list item with three or more common action verbs separated by commas. It misses two actions in one step, and steps written as paragraphs.','1. Open the project and delete the job.'],
 [3,'Compares each heading with the previous heading at the same level, and flags only a common action verb beside an -ing form.','## Project creation\n\n## Deleting a project'],
 [4,'Flags only “To,” the exact heading text, and “follow these steps” or “follow the following steps.” It misses reworded introductions.','## Create a project\n\nComplete these steps to create a project.'],
 [5,'Flags a capitalized small word, such as “The” or “With,” beside another capitalized word; a heading that starts with an action verb and capitalizes every later word; and headings that end in some common nouns, such as “Settings.” It misses other short title-case headings, and it can flag product names or UI labels that it doesn’t know.','## Release Notes','## Frequently Asked Questions'],
 [6,'Knows only 11 British spellings: licence, colour, behaviour, organisation, centre, initialise, optimise, synchronise, analyse, authorise, and customise. It misses other spellings, plurals, and verb forms.','Check the catalogue number and favourite items.','The colours are customised.'],
 [7,'Runs only when every team convention is off. It flags “click” before a target, but not other input-specific verbs.','Tap the Save button.'],
 [8,'Finds only “in order to.” It misses every other wordy phrase.','Due to the fact that the job failed, retry it.'],
 [9,'Flags only a first step that says “Click Add” with no pane, page, tab, window, or menu named just before it.','1. Click Delete.'],
 [10,'Looks only at the last step of a numbered procedure, and only when that step starts with edit, change, or update.','1. Open the project.\n2. Enter a new name.'],
 [11,'Flags only a numbered list with one item. It misses a single instruction split into several steps.'],
 [12,'Knows only 12 controls: Save, OK, Next, Apply, Cancel, Submit, Continue, Finish, Close, Add, Export, and Import. It misses other names that need bold.','Click Delete.'],
 [13,'Knows only the same 12 common buttons, such as Save and OK. It misses other buttons, bold names, and other control types.','Click the Delete button.'],
 [14,'Flags only bold names that follow click, choose, or select and end in an ellipsis or colon.','Open **Export…**.'],
 [15,'Finds only three single-word items at the end of a sentence. It misses longer items and lists in the middle of a sentence.','Review the event logs, system alerts and job reports.'],
 [16,'Finds extra spaces after a period, question mark, or exclamation point only when a letter follows. It misses extra spaces elsewhere.','Stop.  2 jobs remain.'],
 [17,'Finds only a period at the end of a heading. It misses other closing punctuation, and it can flag an abbreviation.','## Create a backup:'],
 [18,'Checks only lines that stand alone, start with The, This, Your, It, We, or You, and contain a listed verb, such as is, can, or failed.','Jobs run every night'],
 [19,'Flags only a list that mixes common action verbs with -ing forms. It misses other mixed structures.','- Remove users\n- User roles\n- It exports data'],
 [20,'Flags a run of more than seven list items. It can’t tell whether a shorter list needs groups, and blank lines between items end the count.'],
 [21,'Flags only a single nested item that starts with “Note:,” “This,” or “For example.” It misses other nesting that isn’t needed.'],
 [22,'Flags only lists nested more than three levels deep. It can’t tell whether fewer levels are still too many.'],
 [23,'Finds only images with an empty description. It can’t see the image, so it misses descriptions that are vague or wrong.','![image1](chart.png)'],
 [24,'Finds only “etc.” at the end of a line. The word list checks “i.e.” and “et al.” separately, and nothing checks other Latin abbreviations.','Use a common format, e.g. CSV.','Review logs, alerts, etc. before you start.'],
 [25,'Knows only one invented verb: “bucketize.”','Dockerize and productionize the app.'],
 [26,'Knows only two words: “graveyard” and “bucketize.”','Park the ticket in the icebox.'],
 [27,'Flags only a list with no text or heading before it. It can’t tell whether an introduction is useful.','Items\n\n- AWS account\n- IAM permissions'],
 [28,'Finds only a comma after a lead-in such as “the following formats,” “as follows,” or “these steps.” It misses other punctuation and missing punctuation.','Use these formats.\n\n- CSV\n- JSON'],
 [29,'Finds only a colon or semicolon at the end of the text just before a table. It misses an introduction with no punctuation.','The table lists the regions\n\n| Region | Code |\n| --- | --- |\n| East | 1 |'],
 [30,'Flags only numbered lists where every item is a short uppercase abbreviation, such as CSV or JSON.','1. Red\n2. Blue'],
 [31,'Flags only bulleted lists where every item contains “priority” or “ranked.”','- Gold\n- Silver\n- Bronze'],
 [32,'Flags only a nested list with one item. It can’t tell whether a longer sublist is needed.'],
 [33,'Compares the indent of a nested item with the text of the item above it. It misses paragraphs, code, and images with the wrong indent.'],
 [34,'Flags only a line that starts with “Note:” directly between two numbered steps. It misses other text that interrupts the steps.','1. Open the job.\n\nThe job takes a minute to load.\n\n2. Select **Run**.'],
 [35,'Flags only numbered lists where every item is a bold term, a period, and a definition.','1. Cache: Temporary storage.\n2. Log: Event history.'],
 [36,'Checks only bold terms followed by a period, and only terms that end in some common nouns, such as “Status.”','- **Release Notes**. A list of changes.'],
 [37,'Flags only a list item that starts with a bold link in brackets and parentheses. It misses other link styles.','- [Cache](cache.md). Temporary storage.'],
 [38,'Flags only a period inside the bold term at the start of a list item. It misses other separators.','- **Log:** Event history.'],
 [39,'Checks only definitions that follow a bold term and a period, for a lowercase first letter or no closing punctuation.','- Log: event history'],
 [40,'Flags only tables with one column. It can’t tell whether a wider table would work better as a list.'],
 [41,'Flags only tables with Description, Details, or Value as the first header and Command, ID, Name, or Resource later.','| Purpose | Command |\n| --- | --- |\n| Start | run |'],
 [42,'Flags only a column that mixes common action verbs with -ing forms. It misses other differences in structure.','| Task | Time |\n| --- | --- |\n| Create jobs | 5 |\n| Job deletion | 2 |'],
 [43,'Finds only blank cells and cells with an em dash. It misses other placeholders.','| Region | Code |\n| --- | --- |\n| East | - |\n| West | TBD |'],
 [44,'Flags only tables with more than seven columns or a cell longer than 140 characters. It doesn’t measure the published width.'],
 [45,'Uses only your answers under Check these yourself in Coverage. It can’t see the published column widths.'],
 [46,'Uses only your answers under Check these yourself in Coverage. It can’t see how the published header looks.'],
 [47,'Flags only the header “Name” on its own. It misses other vague headers.','| Item | Value |\n| --- | --- |\n| East | 1 |'],
 [48,'Flags only headers that end in is, are, has, or will. It misses other headers that depend on the cells.','| The job can | Result |\n| --- | --- |\n| run | Pass |'],
 [49,'Uses only your answers under Check these yourself in Coverage. It can’t see whether headers repeat on each page.'],
 [50,'Flags only headers that end in some common nouns, such as “Status.” It misses other title-case headers.','| Release Notes | Owner |\n| --- | --- |\n| May | Lee |'],
 [51,'Flags only cells that contain capitalized words and a common noun, such as “Approval.” It misses other title-case text.','| State | Count |\n| --- | --- |\n| Not Started | 3 |'],
 [52,'Finds only an ellipsis at the end of a header. It misses other punctuation.','| Status: | Count |\n| --- | --- |\n| Done | 3 |'],
 [53,'Checks cells only when every cell in the table is a short fragment. One longer cell or common verb turns the check off.','| State | Meaning |\n| --- | --- |\n| Pending. | The approval is not complete yet |'],
 [54,'Knows only iOS, iPadOS, macOS, eBay, iPhone, and iCloud at the start of a line. It misses other names and sentences later in the line.','Update the device. iOS supports this feature.'],
 [55,'Knows only NOW, IMMEDIATELY, ALWAYS, and NEVER. It misses other words in capitals.','Do NOT close the window.'],
 [56,'Finds only “AutoScale the.” It misses other feature names used as ordinary verbs.','PowerShell the server.'],
 [57,'Finds only “Virtual Machine (VM)” after other text. It misses every other expanded abbreviation.','Create a Load Balancer (LB).'],
 [58,'Finds “will” directly before show, display, list, open, appear, contain, or include. It misses other verbs.','The job will start.'],
 [59,'Finds only “the user should” before open, click, select, choose, enter, or save. It misses other indirect instructions.','The user must open Settings.'],
 [60,'Finds only “the user” or “users” before can, should, must, or need to. It misses other names for the reader, and a line that mentions administrators or other users.','Customers can change their settings.'],
 [61,'Checks only phrases with after, before, when, or while and an -ing verb, followed by a listed noun such as page or dashboard.','After signing in, the results load.'],
 [62,'Knows only process, class, address, business, access, boss, and witness.','Check the bus’ status.'],
 [63,'Knows only users, admins, writers, customers, servers, hosts, operators, and accounts.','Reset the clients’s passwords.'],
 [64,'Finds only “it’s” before value, status, name, location, size, or version. It also misses “its” used for “it is.”','Check it’s color.'],
 [65,'Knows only VM, API, URL, CPU, ID, IP, GPU, and SDK, and only before punctuation or at the end of a line.','The VM’s are running.','Compare the PDF’s.'],
 [66,'Knows only five openings at the start of a line: After setup, Before installation, After installation, By default, and If necessary.','After the upgrade restart the app.'],
 [67,'Looks for a listed verb, such as ended, started, or failed, directly before the conjunction. It misses clauses that end in other words.','The job ended early but the log remained.'],
 [68,'Finds a comma or period only directly after a double quotation mark. It misses single quotation marks and lines that mention commands or text to enter.','The status is ‘Done’.'],
 [69,'Finds only a semicolon before then, however, or otherwise. It misses other long or joined sentences.','The job ended; the log remained.'],
 [70,'Finds only “toggle” or “click” before Notifications or a check box. It can’t tell which state the reader needs.','Toggle the Alerts option.'],
 [71,'Runs only when the line also mentions disable, off, uncheck, or clear, with “toggle” or “click” before Notifications or a check box.','Toggle Notifications to stop alerts.'],
 [72,'Checks only the capitalization of “Concierto Migrate.” It misses other product names and misspellings.','Open concierto manage.']
 ]);
 put(W,4,[
 [1,'Runs only with team conventions on, and only when the line also mentions any device, a touchscreen, or a keyboard. It misses lines that mention a mouse.','Click Next on your tablet.'],
 [2,'Runs only when every team convention is off, for “choose” before Save, OK, Apply, Cancel, or Submit.','Choose Delete to remove the file.'],
 [3,'Finds only “highlight” before “text to” and copy, move, or delete.','Highlight the paragraph, and then copy it.'],
 [4,'Finds “please” where a request starts, after “can you” and similar words, before common verbs, and at the end of a sentence. It misses less common verbs in the middle of a sentence, and any line that mentions an error or an apology.','On the toolbar please switch tabs.','The upload failed, so please open Settings.'],
 [6,'Runs only for a general audience, and finds only “URL” in capitals. It misses the plural.'],
 [7,'Finds only “you can” before open, use, click, choose, select, enter, or run, with “to” later in the sentence.','You can create a project to continue.'],
 [10,'Finds “backup” only before the, your, this, or all, and only where a verb fits.','Backup files every night.'],
 [11,'Finds only “a back up.” It misses the noun in other positions.','The back up is complete.'],
 [12,'Finds “may” only before fail, occur, be unavailable, take, cause, result, require, appear, vary, or change.','The job may stop.'],
 [13,'Finds “could” only when “now” or “currently” comes later in the sentence.','The app could export CSV files today.'],
 [14,'Finds “install” only when the sentence names the Downloads folder.','Install the archive to your desktop.'],
 [16,'Finds “download” only before “to” and register, install, or activate.','Download the driver, and then use the device.'],
 [18,'Finds only “log in” or “log on” before “to.” It misses other sentences and forms.','Log in with your password.'],
 [20,'Finds “right click” only before the, a, an, or this.','Right click any file.'],
 [21,'Finds “log out” and “log off,” and “signoff” only before “from.” It misses other verb forms.','You are logged out.'],
 [71,'Finds every “alias” except in technical phrases such as “DNS alias.” It can’t tell whether the word means an email address.'],
 [73,'Finds “as well as,” except after work, perform, or run. It can’t tell when the phrase compares two things.'],
 [76,'Finds “bug fix,” but skips lines that mention an issue number, a defect, release notes, or something fixed or resolved.','The release notes list each bug fix.'],
 [77,'Finds “calendar” only as a verb before a meeting, an event, or a call.','Calendar the review.'],
 [84,'Finds “et al.,” but skips lines that contain a year or mention a citation or references.','Lee et al. described the method in 2024.'],
 [86,'Finds “finalize” only before setup, installation, or configuration.','Finalize the report.'],
 [88,'Finds “Hint” only as a label at the start of a line.','Here is a hint.'],
 [91,'Finds “insecure” only before connection, network, site, protocol, or channel.','The password is insecure.'],
 [96,'Runs only for a general audience, and finds only “property page” and “property sheet.”'],
 [101,'Runs only for a general audience, and finds only “unregister.” It misses other verb forms.'],
 [106,'Finds “quit” only before “the app,” “the program,” or “the window.”','Quit Excel.'],
 [109,'Finds a capitalized “Cloud” only before service, services, computing, or platform, and skips the start of a line.','Move the files to the Cloud.'],
 [113,'Finds only “CDN” in capitals, and skips every line that names a vendor’s CDN product.','Configure Azure CDN for the site.'],
 [115,'Finds “on the edge” only when the line also mentions computing, a device, processing, a workload, data, or latency.','Run the model on the edge.'],
 [133,'Finds “read only” only before some nouns, such as access or file, or before punctuation.','Make the folder read only for guests.'],
 [135,'Finds “write only” only before some nouns, such as access or file, or before punctuation.','Make the folder write only for guests.'],
 [160,'Finds “in real-time” only when no other word follows it.','See results in real-time on the dashboard.']
 ]);
 put(O,3,[
 [1,'Checks select, choose, and “click on” before a common button name, such as Save, or before the word button, tab, icon, or link. It misses other controls.','Select Reports.'],
 [2,'Checks click and select only when the sentence mentions a list, an option, or a radio button.','Click West as the region.'],
 [3,'Finds only “click” with “to open” and a context or shortcut menu.','Click the file to see more actions.'],
 [4,'Finds only “click all” at the end of a line. It can’t compare the text with the labels in the product.','Click all of the rows.'],
 [5,'Flags a table with no heading or introduction, and generic openings such as “The table shows.” It can’t tell whether other introductions help the reader.','See the table.\n\n| Region | Code |\n| --- | --- |\n| East | 1 |'],
 [6,'Flags generic openings, such as “The following list shows,” that repeat the heading, and a few stock phrases. It misses reworded repetition.','## Migration prerequisites\n\nBelow are the prerequisites for migration.\n\n- AWS account\n- IAM role'],
 ...[[7,'AWS','Launch an ec2 box.'],[8,'Azure','Create an azure vm.'],[9,'Google Cloud','Open google cloud storage.'],[10,'VMware','Open vsphere.']].map(([n,vendor,miss])=>[n,'Finds only the outdated or incorrect '+vendor+' names in its list, with the exact capitalization. It misses other misspellings and names that the list doesn’t have yet.',miss])
 ]);
 return all;
})();
const RULE_LIMIT_WORD='Looks for the wording in the example and a few close forms, sometimes only in certain phrases. It can miss plurals, other verb forms, and other wordings with the same problem.';
const RULE_LIMIT_GOOGLE='Looks for the forms of the term that this entry covers. It can miss other forms and spellings, and it can’t tell when the guide allows the term, such as in a quotation or in the name of a product.';
const RULE_LIMIT_OTHER='Matches patterns in the text, so it can miss problems that depend on meaning.';
// The limit and the unflagged problems for a rule. Rules without their own entry get a general statement.
function ruleLimit(id){
 const own=Object.hasOwn(RULE_LIMITS,id)?RULE_LIMITS[id]:null;
 return {text:own?own[0]:id.startsWith('MSWSG-WORD-')?RULE_LIMIT_WORD:id.startsWith('GDSG-WORD-')?RULE_LIMIT_GOOGLE:RULE_LIMIT_OTHER,misses:own?own.slice(1):[]};
}
if(typeof module!=='undefined')module.exports={RULE_LIMITS,RULE_LIMIT_WORD,RULE_LIMIT_GOOGLE,RULE_LIMIT_OTHER,ruleLimit};
