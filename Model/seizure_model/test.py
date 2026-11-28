import json
from Model.seizure_model.model_worker import load_model, predict

with open('golden_set.json') as f:
    golden = json.load(f)

model = load_model()
failures = []
for i, example in enumerate(golden):
    actual = predict(model, example['usual_sleep_duration'], example['days'])
    expected = example['expected_probability']
    if abs(actual - expected) > 1e-6:
        failures.append((i, expected, actual))

print(f"{len(golden) - len(failures)}/{len(golden)} passed")
for i, expected, actual in failures:
    print(f"  #{i}: expected {expected}, got {actual}")