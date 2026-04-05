# preprocess.py 
import pandas as pd

# Load dataset
df = pd.read_csv("../dataset/pcos_raw.csv")

#  1. Clean column names
df.columns = df.columns.str.strip()

#  2. Drop unwanted columns
df = df.drop(columns=[
    "Sl. No", 
    "Patient File No.", 
    "Unnamed: 44"
], errors='ignore')

#  3. Convert Yes/No to 1/0
df.replace({
    "Y": 1,
    "N": 0
}, inplace=True)

#  4. Handle missing values
df.fillna(df.median(numeric_only=True), inplace=True)

#  5. Save cleaned dataset
df.to_csv("../dataset/pcos_cleaned.csv", index=False)

print(" Dataset cleaned and saved!")