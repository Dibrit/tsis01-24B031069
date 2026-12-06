--- 
id: 1 
date: 2026-12-05 
tool: bolt_ai
model: boltsb1
stage: planning v.01 
## PPrompt summary 
website creation
## Exact prompt  
We need to create a website for finding lost or abandoned animals. The interface includes three main buttons. The first allows users to switch the language (Russian, Kazakh, or English). The second button is for creating a report: the user is first asked whether they have found an animal or lost one. If they have lost an animal, they provide a description, a contact number, and a photo (uploaded by the user); optionally, they can also include the location where the animal went missing and their own address. If they have found an animal, they provide a description, a photo, and a contact number or email address. The third button leads to a list of all reports, which includes a search bar at the top (searching through the descriptions). Each entry in the list displays a description (truncated if it is too long) and a photo, and indicates whether the animal was lost or found (this can also be used as a filter).You can click on a request to open it in full.There should be no user authentication required, and it must function on both mobile phones and computers. Submissions are automatically deleted after 90 days. When a dog is found, the form should suggest the nearest animal shelter based on a database of shelters in Almaty. There is no need to implement an authentication system; it should operate simply as a website.
## Complete response 
The site works on phones and computers, with a responsive card layout and touch-friendly buttons. I verified everything builds cleanly. One note: shelter addresses and phone numbers are seeded as a starting list — you may want to check they're current and tell me any corrections. 
## Output used  
a fully designed website
## Problems found 
a multitude of SQL-related bugs
## Changes made 
website creation
## Verification sources 
gemin