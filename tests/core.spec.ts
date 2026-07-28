import { TypedEventBus } from '../assets/app/scripts/core/events/TypedEventBus';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import { TimeDomain, TimeService } from '../assets/app/scripts/core/time/TimeService';

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

function testLifetimeScope(): void {
    const order: number[] = [];
    const scope = new LifetimeScope('test');
    scope.defer(() => order.push(1));
    const child = scope.createChild('child');
    child.defer(() => order.push(2));
    scope.defer(() => order.push(3));

    scope.dispose();
    assert(order.join(',') === '3,2,1', 'scopes dispose in reverse ownership order');
    scope.dispose();
    assert(order.length === 3, 'scope disposal is idempotent');
}

function testScopedEvents(): void {
    interface Events {
        ping: number;
    }

    const scope = new LifetimeScope('events');
    const bus = new TypedEventBus<Events>();
    let total = 0;
    bus.on('ping', (value) => {
        total += value;
    }, scope);

    bus.emit('ping', 2);
    scope.dispose();
    bus.emit('ping', 2);
    assert(total === 2, 'scope removes event subscription');
    bus.dispose();
}

function testTimeDomains(): void {
    const scope = new LifetimeScope('time');
    const time = new TimeService();
    let fired = 0;
    time.delay(TimeDomain.Game, 0.1, () => {
        fired += 1;
    }, scope);

    time.update(0.05);
    assert(fired === 0, 'timer waits for its duration');
    time.setPaused(TimeDomain.Game, true);
    time.update(0.1);
    assert(fired === 0, 'paused game clock does not advance timers');
    time.setPaused(TimeDomain.Game, false);
    time.update(0.05);
    assert(fired === 1, 'timer fires after resumed clock reaches deadline');

    scope.dispose();
    time.dispose();
}

testLifetimeScope();
testScopedEvents();
testTimeDomains();
console.log('Core architecture tests passed.');
