from backend.scientific_engine.analysis.asd import calculate_asd

test_psd = [
    0,
    0.0012142556509887898,
    0.00020833333333333337,
    0.00003574434901121044,
    0
]

result = calculate_asd(test_psd)

print("ASD calculation successful!")
print("--------------------------------")

print("ASD values:")

for value in result["asd"]:
    print(value)

print("Units:", result["units"])
