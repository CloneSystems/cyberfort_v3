import './App.css'
import { Route, Switch, Redirect } from "wouter"
import HomePage from "./pages/HomePage.tsx"
import NotFoundPage from "./pages/NotFoundPage.tsx"
import LoginPage from "./pages/LoginPage.tsx"
import ProtectedRoute from "./components/ProtectedRoute.tsx"
import AssessmentPage from "./pages/AssessmentPage.tsx";

function App() {
    return (
        <div>
            <main>
                <Switch>
                    <Route path="/">
                        <Redirect to="/home" />
                    </Route>
                    <Route path="/login" component={LoginPage} />

                    {/* Protected Routes */}
                    <Route path="/home">
                        <ProtectedRoute>
                            <HomePage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/assessment">
                        <ProtectedRoute>
                            <AssessmentPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/notfound">
                        <ProtectedRoute>
                            <NotFoundPage />
                        </ProtectedRoute>
                    </Route>

                    <Route>
                        <Redirect to="/notfound" />
                    </Route>
                </Switch>
            </main>
        </div>
    )
}

export default App
