import CVStudio from "./components/CVStudio.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

export default function App() {
  return (
    <ErrorBoundary>
      <CVStudio />
    </ErrorBoundary>
  );
}
