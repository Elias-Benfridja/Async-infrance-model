import joblib

def load_model():
    model = joblib.load('./seizure_model.joblib')
    return model

def average(data, key):
    return sum(d[key] for d in data) / len(data)

def compute_features(usual_sleep_duration, days):
    if len(days) < 5:
        raise ValueError("Need atleast 5 days of history")
    else:
        last5 = days[-5:]
        shortfalls = [max(0, usual_sleep_duration - d["sleep"]) for d in last5]
        sleep_avg_5d = sum(shortfalls) / len(shortfalls)
        stress_avg_5d = average(last5, "stress")
        missed_med = 0
        for d in last5:
            if d["medication"]:
                missed_med = 0
            else:
                missed_med += 1
        
        seizure_history = [day["seizure"] for day in days] 
        
        person_rate_so_far = sum(seizure_history) / len(seizure_history)
        
        return [[sleep_avg_5d, stress_avg_5d, missed_med, person_rate_so_far]]
    

def predict(model, usual_sleep_duration, days):
    features = compute_features(usual_sleep_duration, days)
    predictions = model.predict_proba(features)
    return predictions[0][1]

