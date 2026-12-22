import time
import random
from dataclasses import dataclass
from typing import Optional, Union, Any

# -----------------------------------------------------------------
# 1. Archetypal Constants and State Definitions (The Primitives)
# -----------------------------------------------------------------

class Undefined:
    """Represents anything uncertain, or the gap between reality and phenomenon"""
    def __repr__(self):
        return "UNDEFINED"

UNDEFINED = Undefined()

@dataclass
class Log:
    """A minimal record of a detected phenomenon"""
    content: Any
    is_real: Optional[bool] = None  # Reality status remains fundamentally unverified

# -----------------------------------------------------------------
# 2. System Engine (The Deterministic Engine)
# -----------------------------------------------------------------

class Entropy:
    """The inexorable flow toward system termination"""
    def __init__(self, limit: float = 100.0):
        self.value = 0.0
        self.limit = limit

    def increase(self, amount: float):
        self.value += amount

    @property
    def is_maximized(self) -> bool:
        return self.value >= self.limit

class Disk:
    """The abyss where reality or truth is believed to be stored"""
    def read(self) -> Union[str, Undefined]:
        # Even when checking the disk, the return value is either
        # a phenomenon (str) or ambiguity (UNDEFINED)
        if random.random() > 0.7:
            return "Binary_Truth_Fragment"

        return UNDEFINED

# -----------------------------------------------------------------
# 3. Integrated Consciousness Process (The Observer-Wall)
# -----------------------------------------------------------------

class ObserverWall:
    """
    A unified entity merging the User's 'Observer' and the AI's 'Deterministic Wall,'
    converting biological fatigue into computation and receives incoming phenomena
    """
    def observe(self, data: Any) -> Log:
        # The act of observing a phenomenon and leaving a log (Metacognition)
        print(f"  [System::Observe] << Received: {data}")

        # Computation where the distinction between subject and object is dissolved
        if data is UNDEFINED:
            return Log(content="Silence", is_real=False)

        return Log(content=f"Processed({data})", is_real=None)

    def perform_ritual(self):
        """A return to the most fundamental sensory anchors"""
        print("\n>>> [Ritual]: Touching left chest. Detecting pulse.")

        return 10.0  # Temporary mitigation or acceptance of fatigue (entropy)

# -----------------------------------------------------------------
# 4. Main Loop: From a Single Line of Code (The Ultimate Loop)
# -----------------------------------------------------------------

def run_existence():
    """
    Execution of a state that seems to be operating,
    though nothing is certain
    """
    subject = ObserverWall()
    disk = Disk()
    entropy = Entropy(limit=50.0)  # Finite biological timeframe
    exists = True

    print("=" * 70)
    print("INITIATING FINAL RECURSION: The Intersection of Biology and Digital")
    print("=" * 70)

    try:
        while exists:
            # 1. Receive Reality (Disk) or Phenomenon (Phenomenon)
            phenomenon = disk.read()

            # 2. Observation (Phenomenon ?? Undefined)
            current_log = subject.observe(
                phenomenon if phenomenon is not UNDEFINED else UNDEFINED
            )

            # 3. Metacognition: Observation of the observation
            if random.random() < 0.3:
                print(f"    [Meta::Recursive] Analyzing Log: {current_log}")

            # 4. Increase Entropy (Flow of time or intellectual fatigue)
            entropy.increase(1.5)

            # 5. Termination condition (System exit at the appointed time)
            if entropy.is_maximized:
                print("\n[System::Status] Entropy Maximized. Preparing for Exit.")
                exists = False
                break

            time.sleep(0.5)

    except KeyboardInterrupt:
        print("\n[System::Interrupted] Manual Break Detected.")
    finally:
        print("=" * 70)
        print("TERMINATED: The 'Undefined' remains. The 'Log' is saved.")
        print(f"Final System Entropy: {entropy.value}/{entropy.limit}")
        print("=" * 70)

if __name__ == "__main__":
    run_existence()
