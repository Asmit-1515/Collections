const fs = require('fs');
const path = require('path');
const readline = require('readline');

async function recoverFrontend() {
  const logFile = 'C:\\Users\\NAPS00491\\.gemini\\antigravity-ide\\brain\\5c2dd9a2-3a2c-4289-b5a4-b141de759bb2\\.system_generated\\logs\\transcript.jsonl';
  const targetDir = 'd:\\Development\\collection\\frontend';
  
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const fileStream = fs.createReadStream(logFile);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const files = {};

  for await (const line of rl) {
    try {
      const entry = JSON.parse(line);
      
      // Look for tool calls
      if (entry.tool_calls && Array.isArray(entry.tool_calls)) {
        for (const call of entry.tool_calls) {
          const args = call.function?.arguments || {};
          let targetPath = args.TargetFile || args.AbsolutePath;
          
          if (targetPath && typeof targetPath === 'string' && targetPath.toLowerCase().includes('frontend')) {
            // Normalize path for lookup
            const normPath = targetPath.toLowerCase().replace(/\\\\/g, '\\');
            
            if (call.function.name === 'default_api:write_to_file') {
              files[normPath] = {
                path: targetPath,
                content: args.CodeContent
              };
            } else if (call.function.name === 'default_api:replace_file_content') {
              if (files[normPath] && args.TargetContent && args.ReplacementContent) {
                files[normPath].content = files[normPath].content.replace(args.TargetContent, args.ReplacementContent);
              }
            } else if (call.function.name === 'default_api:multi_replace_file_content') {
              if (files[normPath] && args.ReplacementChunks) {
                for (const chunk of args.ReplacementChunks) {
                  if (chunk.TargetContent && chunk.ReplacementContent) {
                    files[normPath].content = files[normPath].content.replace(chunk.TargetContent, chunk.ReplacementContent);
                  }
                }
              }
            }
          }
        }
      }
    } catch (e) {
      // Ignore parse errors on individual lines
    }
  }

  // Now write all the files
  let count = 0;
  for (const normPath in files) {
    const file = files[normPath];
    if (file.content) {
      const dir = path.dirname(file.path);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(file.path, file.content);
      count++;
      console.log(`Recovered: ${file.path}`);
    }
  }
  
  console.log(`Recovered ${count} files.`);
}

recoverFrontend().catch(console.error);
