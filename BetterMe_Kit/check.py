import json,pathlib
read=lambda x:json.loads((pathlib.Path(__file__).parent/x).read_text())
db=read('exercises.json')
items={e['id']:e for e in db}
rules=read('rules.json')
cfg=rules['draft_defaults']
ex=read('example.json')
assert len(items)==len(db)==42
for e in db:
 assert e['review_status']=='draft' and len(e['phase_vi'])==3
 assert e['illustration_prompt'] and e['motion_prompt']
 assert all(items[i]['primary_muscles']==e['primary_muscles'] for i in e['alternatives'])
for slots in rules['slots'].values():
 assert set(slots)<={e['movement_pattern'] for e in db}
for d in ex['week']+[ex['short_option']]:
 limit=d.get('minutes',ex['profile']['minutes'])
 t=cfg['warm_and_cool_s']+(len(d['work'])-1)*cfg['station_change_including_rest_s']
 for i,sets,reps in d['work']:
  e=items[i]
  assert set(e['equipment_all'])<=set(ex['profile']['equipment']) and i not in ex['profile']['avoid']
  seconds=reps*{'seconds':1,'minutes':60}.get(e['logging_type'],cfg['working_rep_budget_s'])
  if e['per_side']:seconds=seconds*2+cfg['side_switch_s']
  t+=sets*seconds+(sets-1)*cfg['main_rest_s' if e['exercise_type']=='main' else 'accessory_rest_s']
 print(d['day'],t,'seconds /',limit*60)
 assert t<=limit*60
