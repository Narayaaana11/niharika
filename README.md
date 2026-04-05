# OvaryCare PCOD Project

This project is a PCOD risk prediction web application with:

- A `Flask` backend for authentication and model inference
- A static HTML/CSS/JavaScript frontend
- Dataset preparation and model training scripts inside `notebooks/`


1. Run the existing application with the already trained model
2. Recreate the training pipeline from the raw dataset

## Project Structure

```text
pcod-project/
├── backend/
│   ├── app.py
│   ├── model.pkl
│   ├── scaler.pkl
│   └── users.json
├── dataset/
│   ├── pcos_raw.csv
│   ├── pcos_cleaned.csv
│   └── pcos_final.csv
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── notebooks/
│   ├── preprocess.py
│   ├── feature_selection.py
│   └── train_model.py
└── requirements.txt
```

## What This Project Does

### Frontend

The frontend provides:

- Home / About / Check Risk pages
- User sign-up and sign-in
- A PCOD risk assessment form
- Result visualization using a donut chart
- Downloadable result export for signed-in users

### Backend

The backend provides:

- `POST /signup`
- `POST /signin`
- `POST /predict`

It loads:

- `model.pkl` for prediction
- `scaler.pkl` for feature scaling
- `users.json` for storing signed-up users

### Training Pipeline

The scripts in `notebooks/` are used in this order:

1. `preprocess.py`
2. `feature_selection.py`
3. `train_model.py`

These scripts prepare the dataset and regenerate the trained model files in `backend/`.

## System Requirements

Recommended:

- Windows, macOS, or Linux
- Python `3.11` recommended
- `pip`
- A modern browser such as Chrome or Edge
- Internet access for Google Fonts and Chart.js CDN

No Node.js or npm is required for this project.

## Required Python Packages

The Python dependencies used by the project are:

- `flask`
- `flask-cors`
- `numpy`
- `pandas`
- `scikit-learn`

Install them with:

```powershell
pip install -r requirements.txt
```

## First-Time Setup

From the project root:

```powershell

cd c:\Users\OneDrive\Desktop\pcod-project

pip install -r requirements.txt

```

## How To Run The Project

### Step 1: Start the Backend

Important: run the backend from inside the `backend` folder.

This matters because `app.py` loads `model.pkl` and `scaler.pkl` using relative paths.

```powershell

cd c:\Users\OneDrive\Desktop\pcod-project\backend

python app.py

```

Expected backend URL:

```text
http://127.0.0.1:5000
```

### Step 2: Start the Frontend

Open a second terminal and run a simple static server from the `frontend` folder:

```powershell

cd c:\Users\OneDrive\Desktop\pcod-project\frontend

python -m http.server 5500

```

Then open this URL in the browser:

```text

http://127.0.0.1:5500

```

### Step 3: Use the App

1. Open the site in the browser
2. Sign up or sign in
3. Go to `Check Risk`
4. Fill in the health parameter form
5. Submit the form
6. Review the prediction result
7. Download the result if signed in

## Authentication Notes

- Sign-up data is stored in `backend/users.json`
- Passwords are hashed before being stored
- This is simple local authentication for project/demo use
- There is no database configured

## Prediction Flow

When the user submits the form:

1. Frontend sends JSON to `POST /predict`
2. Backend builds the feature array in this order:
   - age
   - weight
   - height
   - bmi
   - cycle
   - cycle_length
   - hair
   - skin
   - pimples
   - fastfood
   - exercise
3. Backend applies the saved scaler
4. Backend runs the trained model
5. Backend returns:
   - `prediction`
   - `risk`
6. Frontend renders the output and chart

## How To Retrain The Model

If another person wants to regenerate the model:

### 1. Run preprocessing

```powershell
cd c:\Users\saipo\OneDrive\Desktop\pcod-project\notebooks
python preprocess.py
```

This creates:

- `dataset/pcos_cleaned.csv`

### 2. Run feature selection

```powershell
python feature_selection.py
```

This creates:

- `dataset/pcos_final.csv`

### 3. Train the model

```powershell
python train_model.py
```

This creates or overwrites:

- `backend/model.pkl`
- `backend/scaler.pkl`

## Important Notes For Handoff

### 1. Backend startup location matters

Do not run `python backend\app.py` from the project root unless the model path logic is changed.

Run it like this instead:

```powershell
cd backend
python app.py
```

### 2. Frontend is static

The frontend does not need a build step.

### 3. Internet is needed for CDN assets

The frontend currently loads:

- Google Fonts
- Chart.js from jsDelivr CDN

If the receiving person needs an offline version, those assets should be stored locally.

### 4. users.json will keep local accounts

If you want to send a clean project, you can empty `backend/users.json` before sharing.

## Troubleshooting

### Backend says model file is missing

Cause:

- Backend was started from the wrong directory

Fix:

```powershell
cd backend
python app.py
```

### Frontend opens but prediction fails

Cause:

- Flask backend is not running

Fix:

- Make sure `http://127.0.0.1:5000` is running first

### Sign-in or sign-up works but download is blocked

Cause:

- User is not currently signed in in the browser

Fix:

- Sign in again and retry download

### Chart or fonts are not loading

Cause:

- No internet connection or CDN blocked

Fix:

- Use internet access, or replace CDN links with local copies

## Recommended Share Instructions

If you send this project to another person, send:

- The full project folder
- This `README.md`
- The existing `backend/model.pkl` and `backend/scaler.pkl`

Tell them to:

1. Install Python
2. Run `pip install -r requirements.txt`
3. Start the backend from the `backend` folder
4. Start a static server from the `frontend` folder
5. Open the browser and use the app


OPEN TERMINAL CTRL+SHIFT+`

BACKEND EXECUTION (Terminal 1):-

cd backend
python app.py

NOTE :- you should run the backend in the terminal before going to the frontend

FRONTEND EXECUTION(Terminal 2):-

cd frontend
python -m http.server 5500

OR ELSE 

you can directly open file explorer
and open the project file and open frontend file you will see a index(HTML File) double click on it you will be redirected to your respective browser 

