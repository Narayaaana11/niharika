# train_model.py
import pandas as pd
import pickle

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

# Load final dataset
df = pd.read_csv("../dataset/pcos_final.csv")

# Split features & target
X = df.drop("PCOS (Y/N)", axis=1)
y = df["PCOS (Y/N)"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Scaling
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Model
model = RandomForestClassifier(n_estimators=200, max_depth=10)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# Save model
pickle.dump(model, open("../backend/model.pkl", "wb"))
pickle.dump(scaler, open("../backend/scaler.pkl", "wb"))

print(" Model trained & saved!")