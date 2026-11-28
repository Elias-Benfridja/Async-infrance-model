import math
import time
from Model.seizure_model.model_worker import load_model, compute_features

def time_calls(fn, n=1000):
    durations = []
    for _ in range(n):
        start = time.perf_counter()
        fn()
        end = time.perf_counter()
        durations.append(end - start)
    return durations

def percentile(durations, p):
    durations = sorted(durations)
    index = max(math.ceil(p / 100 * len(durations)) - 1, 0)
    return durations[index]



days = [
    {"sleep": 7.2, "stress": 3, "medication": True, "seizure": False},
    {"sleep": 6.8, "stress": 4, "medication": True, "seizure": False},
    {"sleep": 5.5, "stress": 6, "medication": False, "seizure": False},
    {"sleep": 6.0, "stress": 5, "medication": True, "seizure": False},
    {"sleep": 7.0, "stress": 2, "medication": True, "seizure": False},
]

start = time.perf_counter()

model = load_model()

load_time = time.perf_counter() - start

feature_durations = time_calls(lambda: compute_features(days))

features = compute_features(days)
predict_durations = time_calls(lambda: model.predict_proba(features))

print("load time:", load_time)
print("features p50/p95:", percentile(feature_durations, 50), percentile(feature_durations, 95))
print("predict p50/p95:", percentile(predict_durations, 50), percentile(predict_durations, 95))


days = [{"sleep": 7.2, "stress": 3, "medication": True, "seizure": False},{"sleep": 6.8, "stress": 4, "medication": True, "seizure": False},{"sleep": 5.5, "stress": 6, "medication": False, "seizure": False},{"sleep": 6.0, "stress": 5, "medication": True, "seizure": False},{"sleep": 7.0, "stress": 2, "medication": True, "seizure": False},]