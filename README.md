# Machine_Learning_GPA_Prediction

# GradeOwl – Student Final Score Prediction

## 📖 Overview

GradeOwl is a web-based application developed using Streamlit to predict students' final scores based on academic performance and study habits. The application also provides personalized recommendations to help students improve their academic outcomes.

## ✨ Features

* Predict students' final score using Machine Learning.
* Display prediction confidence and evaluation metrics.
* Identify strengths and weaknesses based on user input.
* Generate personalized improvement recommendations.
* Interactive web interface built with Streamlit.

## 🛠️ Technologies Used

* Python
* Streamlit
* Scikit-learn
* XGBoost
* Pandas
* NumPy
* Matplotlib
* Seaborn
* Joblib

## 📂 Project Structure

```
GradeOwl/
│── app.py
│── model.pkl
│── scaler.pkl
│── requirements.txt
│── README.md
│── dataset/
│── notebooks/
│── assets/
```

## 🚀 Installation

1. Clone this repository.

```bash
git clone https://github.com/your-username/GradeOwl.git
```

2. Open the project folder.

```bash
cd GradeOwl
```

3. Install all required libraries.

```bash
pip install -r requirements.txt
```

## ▶️ Run the Application

Run the Streamlit application using:

```bash
streamlit run app.py
```

After the application starts, open the local URL displayed in the terminal (usually `http://localhost:8501`).

## 📊 Machine Learning Models

The project compares four regression models:

* Linear Regression
* Random Forest Regressor
* Gradient Boosting Regressor
* XGBoost Regressor (Best Model)

The final model is XGBoost with an R² Score of approximately **0.753**.

## 📁 Dataset

The dataset contains approximately 8,000 student records with academic and lifestyle features, including:

* Hours Studied
* Previous GPA
* Attendance
* Stress Level
* Exam Anxiety Score
* Tutoring Sessions
* Sleep Hours
* Screen Time
* Diet Quality
* Internet Quality
* Family Income Level

Target variable:

* Final Score

## 📄 License

This project was developed for educational purposes as a university Machine Learning project.
