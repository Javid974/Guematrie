import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environment';
import { By } from '@angular/platform-browser';

import { FinalVibrationTableComponent } from './final-vibration-table.component';

describe('FinalVibrationTableComponent', () => {
  let component: FinalVibrationTableComponent;
  let fixture: ComponentFixture<FinalVibrationTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FinalVibrationTableComponent],
      imports: [CommonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalVibrationTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the expected section headers', () => {
    const headers = fixture.debugElement
      .queryAll(By.css('thead th'))
      .map((header) => header.nativeElement.textContent.replace(/\s+/g, ' ').trim());

    expect(headers).toEqual([
      'Ce qui doit etre rendu, developpe',
      'Karma evolutif',
      'Astrologie',
    ]);
  });
  it('renders date vibrations in Lecture A and keeps the other readings unchanged', () => {
    component.finalVibrationResult.lectureA = [25, 10, 19, 90].map(number => ({
      id: String(number), letter: '', vibrationNumber: number, description: 'Date ' + number,
      vibrationType: 0, vibrationColor: 0, karmic: false, consciousness: false,
    }));
    component.finalVibrationResult.lectureAGroups = component.finalVibrationResult.lectureA.map(detail => [detail]);
    fixture.detectChanges();
    const panels = fixture.debugElement.queryAll(By.css('.interpretation-panel'));
    expect(panels[0].nativeElement.textContent).toContain('Lecture A');
    const values = panels[0].queryAll(By.css('.circleLarge')).map(value => value.nativeElement.textContent.trim());
    expect(values).toEqual(['25', '10', '19', '90']);
    expect(panels[0].nativeElement.textContent).toContain('Date 25');
    expect(panels[2].nativeElement.textContent).toContain('Aucun tarot disponible pour la lecture C.');
  });

  it('renders the original date sum and Lecture B vibrations without a tarot card', () => {
    component.birthDate = '1983-08-11';
    component.finalVibrationResult.lectureB = [100, 21].map(number => ({
      id: String(number), letter: '', vibrationNumber: number, description: 'Lecture B ' + number,
      vibrationType: 0, vibrationColor: 0, karmic: number === 21, consciousness: false,
    }));
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.lecture-b-panel'));
    expect(panel.query(By.css('.tarot-expression')).nativeElement.textContent.trim()).toBe('11+08+19+83=121');
    expect(panel.queryAll(By.css('.circleLarge')).map(value => value.nativeElement.textContent.trim()))
      .toEqual(['100', '21*']);
    expect(panel.nativeElement.textContent).toContain('Lecture B 100');
    expect(panel.nativeElement.textContent).toContain('Lecture B 21');
    expect(panel.queryAll(By.css('.chain-separator')).length).toBe(1);
    expect(panel.query(By.css('img'))).toBeNull();
  });

  it('renders an exact Lecture B vibration without a separator', () => {
    component.birthDate = '1983-08-11';
    component.finalVibrationResult.lectureB = [{
      id: '121', letter: '', vibrationNumber: 121, description: 'Exact',
      vibrationType: 0, vibrationColor: 0, karmic: false, consciousness: false,
    }];
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.lecture-b-panel'));
    expect(panel.query(By.css('.circleLarge')).nativeElement.textContent.trim()).toBe('121');
    expect(panel.queryAll(By.css('.chain-separator')).length).toBe(0);
  });

  it('shows no Lecture B calculation without a birth date', () => {
    const panel = fixture.debugElement.query(By.css('.lecture-b-panel'));
    expect(panel.query(By.css('.tarot-expression'))).toBeNull();
    expect(panel.nativeElement.textContent).toContain('Aucune vibration disponible');
  });

  function setLectureC(number: number, imagePath = 'tarot4.png', description: string | null = 'Description du tarot') {
    component.birthDate = '1983-08-11';
    component.finalVibrationResult.lectureC = {
      summationTarot: number,
      tarotCard: { id: 'card', number, name: 'Carte ' + number, imagePath, description, vibrationId: null },
    };
  }

  it('renders Lecture C calculation, matching card and description', () => {
    setLectureC(4);
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.lecture-c-panel'));
    expect(panel.queryAll(By.css('.tarot-expression')).map(el => el.nativeElement.textContent.trim()))
      .toEqual(['1+1+0+8+1+9+8+3=31', '3+1=4']);
    const image = panel.query(By.css('img')).nativeElement;
    expect(image.getAttribute('src')).toBe(environment.imageBaseUrl + '/tarot4.png');
    expect(image.alt).toBe('Carte 4');
    expect(panel.query(By.css('.tarot-card-description')).nativeElement.textContent.trim()).toBe('Description du tarot');
  });

  it('stops the displayed calculation at 31 when returned by the backend', () => {
    setLectureC(31, 'https://example.com/31.png');
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.lecture-c-panel'));
    expect(panel.queryAll(By.css('.tarot-expression')).map(el => el.nativeElement.textContent.trim()))
      .toEqual(['1+1+0+8+1+9+8+3=31']);
    expect(panel.query(By.css('img')).nativeElement.getAttribute('src')).toBe('https://example.com/31.png');
  });

  it('renders every reduction step for Lecture C', () => {
    setLectureC(3);
    component.birthDate = '1999-09-29';
    expect(component.getLectureCExpressions()).toEqual(['2+9+0+9+1+9+9+9=48', '4+8=12', '1+2=3']);
  });

  it('hides missing card media and description', () => {
    setLectureC(4, '', null);
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.lecture-c-panel'));
    expect(panel.query(By.css('img'))).toBeNull();
    expect(panel.query(By.css('.tarot-card-description'))).toBeNull();
  });

  it('shows an empty Lecture C without a calculation or card when unavailable', () => {
    component.birthDate = '1983-08-11';
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.lecture-c-panel'));
    expect(panel.nativeElement.textContent).toContain('Aucun tarot disponible pour la lecture C.');
    expect(panel.query(By.css('.tarot-expression'))).toBeNull();
    expect(panel.query(By.css('img'))).toBeNull();
  });

  it('renders an empty state when no date details are present', () => {
    expect(fixture.nativeElement.textContent).toContain('Aucun détail de date disponible.');
  });

  it('shows 11, 08, 19, 83 in Lecture A without changing other number formatting', () => {
    component.finalVibrationResult.lectureA = [11, 8, 19, 83].map(number => ({
      id: String(number), letter: '', vibrationNumber: number, description: '',
      vibrationType: 0, vibrationColor: 0, karmic: false, consciousness: false,
    }));
    component.finalVibrationResult.lectureAGroups = component.finalVibrationResult.lectureA.map(detail => [detail]);
    fixture.detectChanges();
    const panel = fixture.debugElement.queryAll(By.css('.interpretation-panel'))[0];
    const values = panel.queryAll(By.css('.circleLarge')).map(value => value.nativeElement.textContent.trim());
    expect(values).toEqual(['11', '08', '19', '83']);
    component.finalVibrationResult.shouldBeReturnDetail = [component.finalVibrationResult.lectureA[1]];
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.result-panel .circleLarge')).nativeElement.textContent.trim()).toBe('8');
    const eight = { ...component.finalVibrationResult.lectureA[1], karmic: true };
    expect(component.getFormattedDateVibrationNumber(eight)).toBe('08*');
    expect(component.getFormattedVibrationNumber(eight)).toBe('8*');
  });

  it('shows a separator only inside a decomposed date part', () => {
    const values = [11, 8, 19, 80, 3].map(number => ({
      id: String(number), letter: '', vibrationNumber: number, description: '',
      vibrationType: 0, vibrationColor: 0, karmic: false, consciousness: false,
    }));
    component.finalVibrationResult.lectureA = values;
    component.finalVibrationResult.lectureAGroups = [[values[0]], [values[1]], [values[2]], [values[3], values[4]]];
    fixture.detectChanges();
    const panel = fixture.debugElement.queryAll(By.css('.interpretation-panel'))[0];
    expect(panel.queryAll(By.css('.circleLarge')).map(value => value.nativeElement.textContent.trim()))
      .toEqual(['11', '08', '19', '80', '3']);
    const groups = panel.queryAll(By.css('.date-detail-group'));
    expect(groups.map(group => group.queryAll(By.css('.chain-separator')).length)).toEqual([0, 0, 0, 1]);
    expect(groups[3].queryAll(By.css('.detail-item'))[0].nativeElement.textContent).toContain('lie a');
    expect(groups[3].queryAll(By.css('.detail-item'))[1].nativeElement.textContent).not.toContain('lie a');
  });

  it('does not crash when a runtime response lacks lectureAGroups', () => {
    const { lectureAGroups, ...response } = component.finalVibrationResult;
    component.finalVibrationResult = response as typeof component.finalVibrationResult;
    expect(() => fixture.detectChanges()).not.toThrow();
  });

});
