# SOL Youth anonymous survey

Static page in `site/`, published by Render from this branch (`youth-survey`).
It shares this repository with the Grow Group dashboard but has no common files or history with `main`. Do not merge the two.

Answers go to the church Supabase project, table `youth_survey_answers`, through the function `submit_youth_survey`.
Only the text and the calendar day are stored. The key in `site/app.js` is the public one: it can submit, it cannot read.
