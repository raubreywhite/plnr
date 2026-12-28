diagram("paired-samples", ["Outcome a", "Outcome b", "Sample 2"], [
  "Outcome a uses the first sample",
  "Outcome b uses the same participants",
  "The second replicate needs a new sample"
], 253, svg => {
  const people = [0,1].map(i => {
    const group = svg.append("g");
    const color = i ? rust : teal;
    label(group,175,25,"Null scenario, replicate " + (i+1),color,17).attr("font-weight",650);
    box(group,38,45,274,72,paper);
    label(group,99,81,"Sample N"+(i+1),color,15);
    for(let j=0;j<100;j++) {
      const x=157+(j%20)*7.4, y=61+Math.floor(j/20)*10;
      if(i) group.append("rect").attr("x",x-2.9).attr("y",y-2.9).attr("width",5.8).attr("height",5.8).attr("fill",color);
      else group.append("circle").attr("cx",x).attr("cy",y).attr("r",3).attr("fill",color);
    }
    return group;
  });
  const outcomes = ["a","b"].map((name,i)=>{
    const x=88+174*i;
    const path=link(svg,175,117,x,181,teal);
    const rect=box(svg,x-77,181,154,59,mint);
    label(svg,x,202,"Outcome "+name).attr("font-weight",650);
    const sample=label(svg,x,226,"");
    return {path,rect,sample};
  });
  return step => {
    const second = step===2;
    people.forEach((g,i) => g.attr("opacity",Number(second)===i ? 1 : 0)
      .style("transform","translateX("+((i-Number(second))*45)+"px)"));
    outcomes.forEach(({path,rect,sample},i)=>{
      const used = i===0 || step>0;
      path.attr("stroke",second ? rust : teal).attr("opacity",used ? 1 : 0);
      rect.attr("fill",used ? second ? peach : mint : paper);
      sample.text(used ? second ? "Sample N2" : "Sample N1" : "Waiting");
    });
    return [
      "Each circle represents one of the 100 participants. The first analysis uses their measurements for outcome a.",
      "Only the outcome changed. The data function needs the scenario and replicate, so the plan reuses sample N1.",
      "The squares represent 100 new participants. Both analyses now use N2. Each person still supplies measurements for a and b."
    ][step];
  };
});
