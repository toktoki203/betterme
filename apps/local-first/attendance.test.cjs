const {test}=require('node:test'), a=require('node:assert/strict'), {summarize,mark,isTraining}=require('./dist/src/attendance.js');
const t='2026-12-15', done=(key,extra={})=>({key,status:'completed',count:1,...extra});
test('empty guest is not checked in',()=>{const z=summarize(t,undefined,[]);a.equal(z.current,0);a.equal(z.today,'');a.equal(z.weekTrained,0);});
test('manual rest day extends prior full workout without creating fake workout',()=>{const before=[done('2026-12-14')], list=mark(t,[],before);const z=summarize(t,list,before);a.deepEqual(list,[t]);a.equal(z.current,2);a.equal(z.weekTrained,1);a.equal(z.today,'checked');});
test('manual double click and manual plus full workout dedupe',()=>{a.equal(mark(t,[t],[]),null);a.equal(mark(t,[],[done(t)]),null);const z=summarize(t,[t,t],[done(t),done(t)]);a.equal(z.current,1);a.equal(z.unique,1);a.equal(z.weekTrained,1);a.equal(z.today,'trained');});
test('yesterday remains current until today ends',()=>a.equal(summarize(t,['2026-12-14','2026-12-13'],[]).current,2));
test('a full missed day breaks current but not record',()=>{const z=summarize(t,['2026-12-13','2026-12-12'],[]);a.equal(z.current,0);a.equal(z.best,2);});
test('no future invalid partial skipped or empty-completed attendance',()=>{const z=summarize(t,['2026-12-16','2026-11-31'],[{status:'skipped',count:5,key:t},{status:'partially_completed',count:1,key:t},{status:'completed',count:0,results:[],key:t}]);a.equal(z.unique,0);a.equal(isTraining({status:'completed',results:[{}]}),true);});
test('midnight and planned-day override use completion local date',()=>{const z=summarize('2026-01-01',['2025-12-31'],[done('2025-12-30',{attendanceDate:'2026-01-01'})]);a.equal(z.current,2);a.equal(z.today,'trained');a.equal(z.weekTrained,1);});
