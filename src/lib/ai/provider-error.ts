// Return only fixed safe messages. Never expose raw provider errors, keys or request headers.
export function providerErrorMessage(error: unknown): string {
  let current=error;
  for(let depth=0;current&&depth<5;depth++) {
    if(typeof current!=='object')break;
    const item=current as {message?:unknown;statusCode?:number;cause?:unknown};
    const message=typeof item.message==='string'?item.message:'';
    if(/customer_verification_required|add a credit card|payment.*required/i.test(message))return 'Groq requires account or billing verification. Check your Groq console before retrying. No booking was saved.';
    if(item.statusCode===401)return 'Groq rejected the API key. Check the private server configuration and restart the app.';
    if(item.statusCode===429)return 'Groq’s token-per-minute allowance is exhausted. Wait at least 60 seconds before sending another question. Repeated retries also use the shared allowance; check your Groq limits if this continues.';
    if(item.statusCode===404)return 'The configured GPT OSS model is unavailable to this Groq project. Check model permissions in your Groq console.';
    current=item.cause;
  }
  return 'The assistant could not complete this response. Please retry. If it persists, check Groq configuration and usage.';
}
