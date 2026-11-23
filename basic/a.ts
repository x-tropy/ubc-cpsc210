function hasDuplicateName(users: { name: string }[]): boolean {
  return users.some(
    (user, index) => users.findIndex((u) => u.name === user.name) !== index
  );
}

function hasDuplicateName2(users: { name: string }[]): boolean {
    let arr: string[] = users.map(o => o.name);
    return arr.some((item, index) => arr.indexOf(item) !== index);
}

console.log(hasDuplicateName2([
    {name: "A"},
    {name: "B"},
    {name: "C"},
]))
