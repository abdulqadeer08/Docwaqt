async function testChat() {
  console.log("Sending chat request...");
  try {
    const res = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Mujhay sir dard hai, kon sa doctor dekhon?" }]
      })
    });

    console.log("Status:", res.status);
    
    if (!res.body) {
      console.log("No body returned");
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let done = false;

    process.stdout.write("Response: ");
    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      if (value) {
        process.stdout.write(decoder.decode(value));
      }
    }
    console.log("\nDone!");
  } catch (err) {
    console.error("Test error:", err);
  }
}

testChat();
