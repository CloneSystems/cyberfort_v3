import './App.css'
import { Route, Switch, Redirect } from "wouter"
import HomePage from "./pages/HomePage.tsx"
import NotFoundPage from "./pages/NotFoundPage.tsx"
import LoginPage from "./pages/LoginPage.tsx"
import ProtectedRoute from "./components/ProtectedRoute.tsx"
import AssessmentPage from "./pages/AssessmentPage.tsx";
import UserManagementPage from "./pages/UserManagementPage.tsx";
import ManageFrameworks from "./pages/FrameworkManagementPage.tsx";
import PolicyRegistrationPage from "./pages/PolicyRegistrationPage.tsx";
import RiskAssessmentPage from "./pages/RiskAssessmentPage.tsx";
import UpdatePasswordPage from "./pages/UpdatePassword.tsx";
import SelfEvaluationPage from "./pages/SelfEvaluationPage.tsx";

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

                    <Route path="/self_evaluation">
                        <ProtectedRoute>
                            <SelfEvaluationPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/policy_registration">
                        <ProtectedRoute>
                            <PolicyRegistrationPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/risk_assessment">
                        <ProtectedRoute>
                            <RiskAssessmentPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/update_password">
                        <ProtectedRoute>
                            <UpdatePasswordPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/framework_management">
                        <ProtectedRoute>
                            <ManageFrameworks />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/user_management">
                        <ProtectedRoute>
                            <UserManagementPage />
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
