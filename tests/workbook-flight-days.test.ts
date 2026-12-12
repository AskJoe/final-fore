import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flightDays} from '../app/campaign/workbook/model';

test('inclusive run days cover short, overnight, and full flights',()=>{
 assert.equal(flightDays('2027-02-22','2027-02-22'),'M');
 assert.equal(flightDays('2027-02-22','2027-02-26'),'M-F');
 assert.equal(flightDays('2027-02-27','2027-02-28'),'Sa-Su');
 assert.equal(flightDays('2027-03-13','2027-03-15'),'Sa-M');
 assert.equal(flightDays('2027-02-22','2027-04-11'),'M-Su');
});
test('preserve program limits and times as flight dates change',()=>{
 assert.equal(flightDays('2027-02-22','2027-04-11','Su 5:30p-6:00p'),'Su 5:30p-6:00p');
 assert.equal(flightDays('2027-02-22','2027-02-26','Su 5:30p-6:00p'),'');
 assert.equal(flightDays('2027-02-25','2027-02-28','Mo-Fr 6:00p-6:30p'),'Th-F 6:00p-6:30p');
 assert.equal(flightDays('2027-02-22','2027-02-26','M/W/F'),'M/W/F');
 assert.equal(flightDays('2027-02-25','2027-02-25','M-Su'),'Th');
});
test('no derived days for incomplete or reversed flights',()=>{
 assert.equal(flightDays('','2027-02-26'),'');
 assert.equal(flightDays('2027-02-27','2027-02-26'),'');
});
