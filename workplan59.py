# SPDX-License-Identifier: MPL-2.0
import re

def need(ok,why):
    if not ok:raise ValueError(why)

def order(graph,defects,stop):
    """Find independent waves. A plan is not a statement that anything finished."""
    need(0<len(graph)<=60 and set(defects)<=graph.keys(),'graph')
    waves={}
    while True:
        need(not stop(),'stopped')
        new=[k for k,deps in graph.items() if k not in waves and k not in defects and deps<=waves.keys()]
        if not new:break
        wave=1+max(waves.values(),default=0)
        waves.update({k:wave for k in new})
    # Separate graph walk certifies each reported level and the source of every block.
    def proof(k):
        seen=set()
        fringe={k}
        while fringe:
            need(not stop(),'stopped')
            item=fringe.pop()
            if item in seen:continue
            seen.add(item)
            fringe.update(graph.get(item,set())-seen)
        loop=any(k in graph.get(dep,set()) for dep in seen)
        return dict(missing=sorted(seen-graph.keys()),cycle=loop,blocked=sorted((seen&defects)-{k}))
    records={}
    for k,deps in graph.items():
        status=proof(k)
        wave=waves.get(k)
        if wave is not None:
            need(not any(status.values()) and k not in defects and deps<=waves.keys()
                 and wave==1+max((waves[x]for x in deps),default=0),'order')
        else:
            need(k in defects or bool(deps-waves.keys()),'unexplained_block')
        records[k]=dict(wave=wave,**status)
    # A row downstream of a cycle is held, but does not itself form the cycle.
    cycles={k for k,rec in records.items() if rec['cycle']}
    for k,rec in records.items():
        if rec['wave'] or rec['cycle'] or rec['missing'] or rec['blocked'] or k in defects:continue
        seen=set()
        fringe={k}
        while fringe:
            need(not stop(),'stopped')
            cur=fringe.pop()
            seen.add(cur)
            fringe.update(graph.get(cur,set())-seen)
        rec['blocked']=sorted(cycles & seen)
        need(rec['blocked'],'unverified_block')
    return records

def schedule(columns,rows,bound,issues,stop):
    """Shared source of truth for display and single-row dispatch. Never assume a prerequisite finished."""
    key,parent=bound
    ids=[row[columns.index(key)]for row in rows]
    valid=lambda x:re.fullmatch(r'[א-תA-Za-z0-9][א-תA-Za-z0-9_-]{0,23}',x)
    if (len({x.casefold()for x in ids})!=len(ids) or not all(valid(k)for k in ids)
            or len(ids)!=len(issues) or len(rows)>60):return None
    graph={}
    for k,row in zip(ids,rows):
        raw=row[columns.index(parent)] if parent else ''
        deps=[d.strip() for d in raw.split('+')]if raw else []
        if not all(valid(p)for p in deps) or len(deps)!=len(set(deps)):return None
        graph[k]=set(deps)
    missing={key for key,found in zip(ids,issues) if found}
    planning=order(graph,missing,stop)
    return ids,graph,planning
