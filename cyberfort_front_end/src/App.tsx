import './App.css'
import { Route, Switch, Redirect } from "wouter"
import HomePage from "./pages/HomePage.tsx"
import NotFoundPage from "./pages/NotFoundPage.tsx"
import LoginPage from "./pages/LoginPage.tsx"
import RegisterPage from "./pages/RegisterPage.tsx"
import ProtectedRoute from "./components/ProtectedRoute.tsx"
import AssessmentsPage from "./pages/AssessmentsPage.tsx";
import UserManagementPage from "./pages/UserManagementPage.tsx";
import ManageFrameworks from "./pages/FrameworkManagementPage.tsx";
import PolicyRegistrationPage from "./pages/PolicyRegistrationPage.tsx";
import RiskRegistrationPage from "./pages/RiskRegistrationPage.tsx";
import UpdatePasswordPage from "./pages/UpdatePassword.tsx";
import ProductRegistrationPage from "./pages/ProductRegistrationPage.tsx";
import ZapPage from "./pages/ZapPage.tsx";
import NmapPage from "./pages/NmapPage.tsx";
import SemgrepPage from "./pages/SemgrepPage.tsx";
import OsvPage from "./pages/OsvPage.tsx";
import ObjectivesChecklistPage from "./pages/ObjectivesChecklistPage.tsx";
import SettingsPage from "./pages/SettingsPage.tsx";
import AdminAreaPage from "./pages/AdminAreaPage.tsx";
import HistoryAreaPage from "./pages/HistoryAreaPage.tsx";

function App() {
    return (
        <div>
            <main>
                <Switch>
                    <Route path="/">
                        <Redirect to="/home" />
                    </Route>
                    <Route path="/login" component={LoginPage} />
                    <Route path="/register" component={RegisterPage} />

                    {/* Protected Routes */}
                    <Route path="/home">
                        <ProtectedRoute>
                            <HomePage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/assessments">
                        <ProtectedRoute>
                            <AssessmentsPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/product_registration">
                        <ProtectedRoute>
                            <ProductRegistrationPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/policies_registration">
                        <ProtectedRoute>
                            <PolicyRegistrationPage />
                        </ProtectedRoute>
                    </Route>


                    <Route path="/risk_registration">
                        <ProtectedRoute>
                            <RiskRegistrationPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/objectives_checklist">
                        <ProtectedRoute>
                            <ObjectivesChecklistPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/update_password">
                        <ProtectedRoute>
                            <UpdatePasswordPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/zap">
                        <ProtectedRoute>
                            <ZapPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/nmap">
                        <ProtectedRoute>
                            <NmapPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/semgrep">
                        <ProtectedRoute>
                            <SemgrepPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/osv">
                        <ProtectedRoute>
                            <OsvPage />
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

                    <Route path="/settings">
                        <ProtectedRoute>
                            <SettingsPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/admin">
                        <ProtectedRoute>
                            <AdminAreaPage />
                        </ProtectedRoute>
                    </Route>

                    <Route path="/history">
                        <ProtectedRoute>
                            <HistoryAreaPage />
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
