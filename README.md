# electron

An Electron application with React and TypeScript

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Project Setup

### Install

```bash
$ npm install
```

### Development

```bash
$ npx prisma generate

$ npx prisma db push

$ npm run dev
```

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```

## Architecture Overview

This application is an **Electron** app scaffolded using `npm create @quick-start/electron@latest`.

### Project Structure

The `src` directory is divided into three primary layers to maintain a secure and organized environment:

- **Main**: Contains the core business logic (**Controller/Model**).
- **Preload**: Acts as the secure **Bridge** between the UI and the system.
- **Renderer**: The UI layer (**View**) that interacts with the user.

### Design Pattern & Data Flow

The application follows the **MVC (Model-View-Controller)** pattern. The **Renderer** interacts with the **Main** process through APIs exposed by the **Preload** script, ensuring real-time UI updates while maintaining process isolation.

### Core Modules (Main Process)

The business logic in the `main` folder is organized into three specialized modules:

1.  **Message Module**: Manages all message-related logic and data processing.
2.  **Chat Module**: Handles chat session management and state.
3.  **Security Module**: Responsible for encryption, and application security.

## Architecture Overview

This is an **Electron** application (MVC pattern) scaffolded with `@quick-start/electron`.

### Layered Structure

- **Renderer (`/src/renderer`)**: The **View** (React). Handles UI and user interactions.
- **Preload (`/src/preload`)**: The **Bridge**. Safely exposes IPC events to the UI.
- **Main (`/src/main`)**: The **Controller/Model**. Contains three core logic modules:
  - **Message**: Logic for processing and storing messages.
  - **Chat**: Manages chat states and room updates.
  - **Security**: Handles authentication and encryption.

---

## Trade-offs

- **Socket.io in Main Process**: By running the socket in the Main process, the connection stays alive even if the UI refreshes. However, this adds complexity as all data must be serialized across the **IPC Bridge**, which can cause a slight overhead for extremely high-frequency data.

---

## Future Improvements

1.  **Worker Threads**: Move heavy encryption or message processing into a **Node.js Worker Thread** to keep the Main process responsive for window management.
