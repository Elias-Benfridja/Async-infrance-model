import pandas as pd
import numpy as np
import joblib
import json

df = pd.read_csv('seizure_dataset.csv')

def med_streak(s):
    streak = 0
    result = []
    for missed in s:
        streak = streak + 1 if missed else 0
        result.append(streak)
    return pd.Series(result, index=s.index).shift(1)

df['sleep_avg_5d'] = df.groupby('person_id')['Shortfall'].transform(lambda s: s.rolling(5).mean().shift(1))
df['stress_avr_5d'] = df.groupby('person_id')['Stress'].transform(lambda s: s.rolling(5).mean().shift(1))
df['med_streak'] = df.groupby('person_id')['Missed_Med'].transform(med_streak)
df['person_rate_so_far'] = df.groupby('person_id')['Seizure'].transform(lambda s: s.expanding().mean().shift(1))
df['Set'] = np.where(df['Day'] >= 293, 'test', 'train')

model = joblib.load('seizure_model.joblib')

eligible = df.dropna(subset=['sleep_avg_5d', 'stress_avr_5d', 'med_streak', 'person_rate_so_far'])
test_rows = eligible[eligible['Set'] == 'test'].sample(n=20, random_state=42)

baseline_rows = df[df['Shortfall'] > 0].groupby('person_id').first()

golden = []
for _, row in test_rows.iterrows():
    person_id = row['person_id']
    usual_sleep_duration = baseline_rows.loc[person_id, 'Sleep'] + baseline_rows.loc[person_id, 'Shortfall']

    expected_features = [[row['sleep_avg_5d'], row['stress_avr_5d'], row['med_streak'], row['person_rate_so_far']]]
    expected_probability = float(model.predict_proba(expected_features)[0][1])

    history = df[(df['person_id'] == person_id) & (df['Day'] < row['Day'])].sort_values('Day')
    days_payload = [
        {
            "sleep": h['Sleep'],
            "stress": h['Stress'],
            "medication": not bool(h['Missed_Med']),
            "seizure": bool(h['Seizure']),
        }
        for _, h in history.iterrows()
    ]

    golden.append({
        "usual_sleep_duration": float(usual_sleep_duration),
        "days": days_payload,
        "expected_probability": expected_probability,
    })

with open('golden_set.json', 'w') as f:
    json.dump(golden, f, indent=2)

print(f"wrote {len(golden)} golden examples")