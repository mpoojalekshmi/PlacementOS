# PlacementOS web client

React 19 and Vite render the placement dashboard, study planner, application tracker, practice logs and interview preparation screens.

![PlacementOS sign-in screen with empty fields](../docs/sign-in.png)

## Start the client

Start the [Express API](../README.md#local-setup) first. In this directory run `npm ci` and `npm run dev`. Open [localhost:5173](http://localhost:5173). Set `VITE_API_BASE_URL` only when the API differs from `http://localhost:8080/api`. Vite exposes client environment values to the browser.

- [App.jsx](src/App.jsx) defines public and protected routes. The API test page is development-only.
- [AuthProvider.jsx](src/context/AuthProvider.jsx) manages the signed-in user.
- [Axios configuration](src/api/axios.js) connects the [service modules](src/services) to Express.
- [Pages](src/pages) compose the [feature components](src/components) and [styles](src/styles).

Run `npm run lint`, `npm run build` and `npm run preview`. Check the mobile navigation, the sign-in form and protected dashboard redirects. See the [project guide](../README.md) for backend setup and known gaps.

The client uses the [Vite React plugin](https://github.com/vitejs/vite-plugin-react) for development and Fast Refresh.
