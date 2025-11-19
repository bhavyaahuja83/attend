import { useState } from "react";
import axios from "axios";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(false);

  const loginAndFetch = async () => {
    try {
      setLoading(true);

      const payload = {
        UserName: username,
        Password: password,
        IpAddress: "",
        UserType: "",
      };

      // LOGIN CALL
      const loginRes = await axios.post(
        "https://uatapi.ncuindia.edu/api/Authentication/ValidateUser",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      const token = loginRes.data.token;
      const userId = loginRes.data.User.UserId;

      // ATTENDANCE CALL
      const attRes = await axios.get(
        `https://uatapi.ncuindia.edu/api/myapp/Registration/GetAttendanceSummary?userId=${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const parsed = JSON.parse(attRes.data.Data);
      setAttendance(parsed);

      setLoading(false);
    } catch (e) {
      console.error(e);
      alert("Login / Fetch failed");
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 30, fontFamily: "sans-serif" }}>
      <h2>NCU Attendance Viewer</h2>

      {!attendance && (
        <>
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ display: "block", padding: 8, marginBottom: 10 }}
          />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ display: "block", padding: 8, marginBottom: 10 }}
          />

          <button onClick={loginAndFetch} disabled={loading}>
            {loading ? "Loading..." : "Login"}
          </button>
        </>
      )}

      {attendance && (
        <>
          <h3 style={{ marginTop: 20 }}>Attendance Summary</h3>

          <table border="1" cellPadding="8" style={{ marginTop: 10 }}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Lectures</th>
                <th>Present</th>
                <th>Absent</th>
                <th>OnDuty</th>
                <th>%</th>
              </tr>
            </thead>

            <tbody>
              {attendance.map((c) => (
                <tr key={c.CourseCode}>
                  <td>{c.CourseCode}</td>
                  <td>{c.TotalLectures}</td>
                  <td>{c.TotalPresent}</td>
                  <td>{c.TotalAbsent}</td>
                  <td>{c.TotalOnDuty}</td>
                  <td>{c.Percentage1}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default App;
