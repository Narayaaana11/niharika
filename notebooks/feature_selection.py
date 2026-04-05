# feature_selection.py
import pandas as pd

df = pd.read_csv("../dataset/pcos_cleaned.csv")

# Select best features
selected_columns = [
    "Age (yrs)",
    "Weight (Kg)",
    "Height(Cm)",
    "BMI",
    "Cycle(R/I)",
    "Cycle length(days)",
    "hair growth(Y/N)",
    "Skin darkening (Y/N)",
    "Pimples(Y/N)",
    "Fast food (Y/N)",
    "Reg.Exercise(Y/N)",
    "PCOS (Y/N)"
]

df = df[selected_columns]

# Save final dataset
df.to_csv("../dataset/pcos_final.csv", index=False)

print("Feature selection done!")