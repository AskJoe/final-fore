"""Render a private transaction from the reviewed, local research JSON."""
from pathlib import Path
import json
import sys

folder=Path(sys.argv[1])
sql=Path(__file__).with_name('stage-reviewed-research.sql').read_text()
for mark,name in [('sources','registry'),('tv','tv'),('radio','radio'),('held','held')]:
    raw=(folder/(name+'.json')).read_text()
    json.loads(raw)
    sql=sql.replace('__'+mark+'__',"'"+raw.replace("'","''")+"'")
(folder/'stage.sql').write_text(sql)
print('Private staging SQL bytes',len(sql.encode()))
