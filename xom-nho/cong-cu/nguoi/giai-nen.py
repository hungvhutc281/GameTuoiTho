import zipfile,sys,os,re
z=zipfile.ZipFile(sys.argv[1]);n=0
for i in z.infolist():
    if i.is_dir() or '..' in i.filename or i.filename.startswith('/'): continue
    if re.match(r'(skins/.*asian|hair/|eyebrows/|eyelashes/|teeth/teeth_base|tongue/|clothes/(male_casual|female_casual|male_work|female_eleg)|proxymeshes/|packs/)',i.filename) and not i.filename.endswith('.thumb'):
        z.extract(i,sys.argv[2]);n+=1
print(n)
