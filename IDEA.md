LazyCreator — Proposed Local-First Architecture

Architecture proposal
 Local web application

LazyCreator will run as a web application on the user's own computer, accessed through a browser at an address such as http://localhost:3000.

The application will keep its database, uploaded media, drafts, captions, schedules, and publishing history on that computer. It will not depend on a LazyCreator cloud server.

Core principle: Your computer is the server, and your browser is the interface.
1. High-level architecture
User's browser

LazyCreator interface · localhost


Local application server

API · Business logic · Authentication · Publishing coordinator


Local database
Drafts, captions, schedules, history

Local filesystem
Images and videos

OS credential storage
Protected account tokens

Local scheduler
Scheduled publishing jobs



External social media APIs

Instagram · Threads · Facebook · TikTok · X
Only contacted when required for account authorization or publishing

The application should not send user content to a LazyCreator-operated cloud service.
2. Recommended technology structure
This is a proposed stack, not a final decision.
Layer	Proposed technology	Purpose
Frontend	Next.js + TypeScript	User interface
Styling	Tailwind CSS	Interface styling
Local server	Next.js server-side functionality	API and application logic
Database	SQLite	Store application data locally
Database access	Prisma ORM	Query and manage database
Media storage	Local filesystem	Store images and videos
Credential storage	OS keychain	Secure social account tokens
Scheduler	Local background worker	Process scheduled posts
Preview	Browser-based rendering	Preview platform-specific content

Why SQLite?
SQLite is suitable because LazyCreator is a single-user local application.
- No separate database server is required.
- The database is stored as a file.
- Data stays on the user's computer.
- Backup and restore are straightforward.
3. Local storage structure
I propose keeping application data in a dedicated LazyCreator data directory, separate from the source code.
lazycreator-data/
├── database/
│   └── lazycreator.db
│
├── media/
│   ├── images/
│   ├── videos/
│   └── thumbnails/
│
├── exports/
│
├── logs/
│
└── backups/


The database stores references to media files rather than storing large image and video files directly.

For example:
- posts — post details and general status.
- media — media file metadata and local paths.
- captions — original and platform-specific captions.
- post_platforms — selected platforms and their publishing details.
- scheduled_posts — scheduled publishing times.
- publishing_history — publishing attempts and results.
Social account tokens should not be stored as plaintext in the SQLite database. Store them using the operating system's secure credential storage.
4. How the application works
A. Creating a post
1. Upload media
   
   The browser sends the selected image or video to the local application server. The server saves it in the local media directory.
2. Select platforms
   
   The user selects Instagram, Threads, Facebook, TikTok, X, or any combination.
3. Prepare captions
   
   The application stores the original caption and separate versions for each selected platform in SQLite.
4. Preview
   
   The application displays the content and caption as they would appear in the selected platform's supported format.
5. Save or publish
   
   The post is saved locally as a draft, prepared for manual publishing, or scheduled for automatic publishing where supported.
B. Manual publishing
For platforms or content types that cannot be automatically published through official APIs:
1. LazyCreator retrieves the media from local storage.
2. The user copies the platform-specific caption.
3. The user downloads the media if needed.
4. LazyCreator opens the selected platform.
5. The user completes the publishing process.
6. The user can record the result in LazyCreator.
The application should not use browser automation or unofficial methods to bypass platform restrictions.
C. Automatic publishing
For supported platforms:
1. The user connects their social account through the platform's official authorization process.
2. LazyCreator stores the returned credentials securely in the operating system's credential storage.
3. The scheduler identifies posts that are due.
4. The local publishing worker checks the post and account status.
5. The worker sends the required content to the official platform API.
6. The application records the result locally.
Each platform integration should be independent. A failure on one platform should not automatically prevent publishing to another selected platform.
5. Background scheduler
This is an important part of the local-first architecture.

Because LazyCreator runs on the user's computer, the scheduler also runs locally.
Example: Scheduled publishing
1. 10:00 AM — User schedules a post
   
   The schedule is saved in SQLite.
2. 11:55 AM — Local worker checks schedules
   
   It identifies posts approaching their publishing time.
3. 12:00 PM — Publishing time
   
   The worker processes the scheduled post.
4. 12:01 PM — Result recorded
   
   The post's publishing status is updated in the local database.

Important limitation: The computer must be running, and LazyCreator's local server and background worker must be active for scheduled publishing to happen.
Computer/app state	Scheduled publishing
Computer on, LazyCreator running	Can run
Computer on, browser closed, local server running	Can run
Computer sleeping	Cannot reliably run
Computer shut down	Cannot run
Application restarted after missed schedule	Needs recovery handling

The scheduler should check for overdue jobs when the application starts again. It should not blindly publish every missed post; the user should be able to review what happened and decide how to proceed.
6. Security and privacy
Local-first does not automatically mean secure. The architecture should include these protections:
Area	Proposed protection
Local server	Bind to 127.0.0.1, not all network interfaces
Database	Keep it inside the user's local data directory
Media	Never upload automatically to external storage
Credentials	Use OS keychain or credential manager
API requests	Use HTTPS when communicating with social platforms
Local API	Validate requests and protect against unauthorized local access
Logs	Avoid recording access tokens or sensitive content
Backups	Keep backups local unless the user explicitly exports them

There are two important privacy boundaries:
- LazyCreator itself does not need a cloud account or central server.
- When the user publishes through a social media API, the selected platform receives the content. This is necessary for publishing and is subject to that platform's policies.
7. Application startup and lifecycle
I recommend a simple local application lifecycle:
1. User starts LazyCreator.
2. The local server starts.
3. The background scheduler starts.
4. The application checks its database and pending jobs.
5. The browser opens the LazyCreator interface.
6. The user manages content through the browser.
7. When the user exits, the server and scheduler stop gracefully.
For the initial implementation, the user can start the application using a local command. A convenient desktop launcher can be considered later without changing the local-first architecture.
8. Proposed project structure
lazycreator/
├── AGENTS.md
├── README.md
│
├── docs/
│   ├── PROJECT_BRIEF.md
│   ├── REQUIREMENTS.md
│   ├── ROADMAP.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── LOCAL_STORAGE.md
│   ├── SECURITY.md
│   └── SOCIAL_MEDIA_INTEGRATION.md
│
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── library/
│   │   ├── composer/
│   │   ├── calendar/
│   │   └── history/
│   │
│   ├── components/
│   ├── modules/
│   │   ├── media/
│   │   ├── captions/
│   │   ├── publishing/
│   │   ├── scheduling/
│   │   └── platforms/
│   │
│   ├── server/
│   │   ├── database/
│   │   ├── storage/
│   │   ├── credentials/
│   │   └── scheduler/
│   │
│   └── lib/
│
└── prisma/
    └── schema.prisma


This is a logical organization proposal. The exact structure should be adjusted after choosing the implementation details.
9. Important architectural decisions
There are a few things we should settle before implementation.
Decision	My recommendation	Reason
Application model	Local Node.js server	Runs entirely on the user's computer
Database	SQLite	Simple local database
Media storage	Local filesystem	Keeps large media files outside the database
Background processing	Separate local worker	Allows publishing without keeping the browser open
Account credentials	OS credential storage	Better protection than plaintext
Network access	Localhost only	Prevents other devices from accessing the application by default
User accounts	No registration system initially	Designed as a local, single-user application

Two technical challenges to investigate
1. Social media OAuth

Connecting social media accounts requires authorization through each platform. Some platforms may impose requirements on OAuth callback URLs, app registration, permissions, and review processes.

We need to verify whether each platform supports the required authorization flow from a localhost application before implementing its integration.

2. Operating system compatibility

OS credential storage differs between Windows, macOS, and Linux. We should choose a solution that can work across the operating systems we intend to support.

10. Development phases with this architecture
The local-first foundation should be established before building the application features.
Phase	Work
Foundation	Local server, SQLite, filesystem storage, configuration, secure credentials
Phase 1	Content Library, Composer, Platform Selection, Caption Manager, Manual Publishing
Phase 2	Calendar, Local Scheduler, Post History, Missed-job recovery
Phase 3	Official API integrations, Automatic Publishing, Publishing Status Tracking

No AI functionality or visual workflow editor is included.
11. My final architecture recommendation
LazyCreator
Create once. Publish everywhere.
Local-first architecture
Proposed foundation
- Next.js + TypeScript
- Node.js local application server
- SQLite + Prisma
- Local filesystem for media
- OS credential storage for social accounts
- Separate background publishing worker
- Browser interface accessed through localhost

Data ownership
User's computer

Primary storage

No LazyCreator cloud database, cloud media storage, or mandatory cloud account.

Next step: Before finalizing the architecture, we should decide which operating systems LazyCreator must support: Windows only, Windows and macOS, or Windows, macOS, and Linux. This affects the credential-storage and application-launching implementation.