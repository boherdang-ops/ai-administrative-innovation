// Historic content/print checks permit only the new, reviewed presentation asset references.
export function withoutReadingAssets(source){return source.replace(/<link rel="stylesheet" href="[^"<>]*reading-ui\.css\?v=reading-20261223">/g,'').replace(/<script src="[^"<>]*reading-ui\.js\?v=reading-20261223"><\/script>/g,'').replace("+f'</body></html>'","+'</body></html>'");}
