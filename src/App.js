import React, { useState } from "react";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    hoursStudied: "",
    previousScore: "",
    attendance: "",
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPrediction(null);

    const { hoursStudied, previousScore, attendance } = formData;

    if (!hoursStudied || !previousScore || !attendance) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Hours_Studied: Number(hoursStudied),
          Previous_Exam_Score: Number(previousScore),
          Attendance_Percentage: Number(attendance),
        }),
      });

      if (!response.ok) {
        let errorMsg = "Something went wrong";
        try {
          const errorData = await response.json();
          if (errorData.error) errorMsg = errorData.error;
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const data = await response.json();
      setPrediction(data.predicted_final_exam_score);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Student Score Predictor</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Hours Studied</label>
            <input
              type="number"
              step="0.1"
              name="hoursStudied"
              value={formData.hoursStudied}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Previous Exam Score</label>
            <input
              type="number"
              step="0.1"
              name="previousScore"
              value={formData.previousScore}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Attendance Percentage</label>
            <input
              type="number"
              step="0.1"
              name="attendance"
              value={formData.attendance}
              onChange={handleChange}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Predicting..." : "Predict Score"}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {prediction !== null && !error && (
          <div className="result">
            Predicted Final Exam Score:{" "}
            <strong>{prediction.toFixed(2)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
