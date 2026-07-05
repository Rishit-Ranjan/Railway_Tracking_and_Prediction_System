import openai

client = openai.OpenAI(
    base_url="http://127.0.0.1:5272/v1",
    api_key="local-key"
)

response = client.chat.completions.create(
    model="qwen2.5-coder-0.5b-instruct-generic-gpu:4",
    messages=[
        {"role": "user", "content": "Write a quick Python hello world function"}
    ]
)

print(response.choices[0].message.content)