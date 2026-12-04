# Early Concept

My current plan for my project is to create an application to view data from the MC Championship API (https://github.com/Noxcrew/mcchampionship-api) in an interesting way. MC Championship is a Minecraft tournament featuring 10 teams of 4 players competing across 8 minigames, and the API contains data for who plays on which team and the scores they get in each minigame.

I do not have a set idea yet for what data will be displayed, but one idea I have is to show a graph of which players have been on a team with other players to create a network - similar to how you might have friends of friends on a social media site. Another idea is to track a player's average scores across different minigames, along with a way to compare these to other players.

The app will have an authentication feature to access an admin panel, which will be used to sort the data from the API - some of this data may need to be cleaned or adjusted due to players changing their username between events or playing on a different account to usual. The data will also be stored in a database, both to keep this cleaned data and to reduce the number of required API calls.



# Final architecture plan

My plan for the app's purpose still remains to display and analyse interesting data from the MC Championship (MCC) API. The data accessed includes statistics such as which players participate on each team, and what score each team and player gets in each minigame; the data I plan to display is which players are often on a team with other players, how players influence their teammate's performances, and so on. The target audience for this is people who are heavily interested in MCC and statistics.

The technology stack will be very similar to what has been explored in class. The app will be made using Sveltekit, with Express and Monogoose used for the backend and the data. The app will then be hosted on Vercel and Railway.

The style of the UI will use colours and designs detailed by MCC's brand guidelines (https://drive.google.com/drive/folders/1oGP29BbBGLGq9ZG4cz_mYrgpC7eWo-L9). Users will be able to log in to access a page of their own, in which they can bookmark/save interesting data they can find. The rest of the site will be split into several different tabs for the different data types, in which users can input a player's name to view data about them, and navigate to other players from there.

The minimum viable product is a website which allows users to view the data from the API, such as player and team scores throughout different events. The major features that will be added from here are the different data viewers - primarily the one to view the links between players teaming with each other, followed by players' impact on each other's performances, and any other data that I find interesting.

The main challenge I anticipate is settling on a good way to view this data - it will likely end up very complex, and will need technologies I'm not super familiar with yet such as canvases, so the biggest experiment I need to work on is learning how canvases work and how they can be used to display graph-like elements.

I've learned how the API works, and have managed to retrieve all the data needed, and am currently working on caching this in my own database to avoid repeat calls to the API and to clean up the data as some aspects will need to be removed or added in manually. In class and independent study, I've experimented with different aspects of other APIs, Sveltekit, CSS, and so on.

