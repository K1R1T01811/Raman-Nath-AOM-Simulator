import numpy as np
from scipy.special import jv

# Constants
v_sound = 4200  # m/s
L = 0.01        # m
n0 = 1.46
lambda_min = 400e-9
lambda_max = 700e-9
delta_n_max = 1.5e-4


def compute_bessel_intensities(v, orders):
    """Return {m: J_m^2(v)} for m in orders."""
    return {int(m): float(jv(m, v)**2) for m in orders}


def compute_grating_spacing(freq_MHz):
    f = freq_MHz * 1e6
    return v_sound / f  # meters


def compute_diffraction_angles(lambda_nm, freq_MHz, orders):
    """Return {m: theta_m (radians) or None if not real} for m in orders."""
    lam = lambda_nm * 1e-9
    Lambda = compute_grating_spacing(freq_MHz)
    result = {}
    for m in orders:
        val = m * lam / Lambda
        if abs(val) > 1:
            result[int(m)] = None
        else:
            result[int(m)] = float(np.arcsin(val))
    return result


def compute_modulation_index(amp, lambda_nm):
    """
    amp: 0.1–1.0 (relative, 1.0 = delta_n_max)
    lambda_nm: nm
    """
    lam = lambda_nm * 1e-9
    delta_n = delta_n_max * amp
    v = (np.pi * delta_n * L) / lam
    return float(v)


def compute_Q_parameter(lambda_nm, freq_MHz):
    lam = lambda_nm * 1e-9
    Lambda = compute_grating_spacing(freq_MHz)
    Q = (2 * np.pi * lam * L) / (n0 * Lambda**2)
    return float(Q)


def compute_bragg_angle(lambda_nm, freq_MHz):
    lam = lambda_nm * 1e-9
    Lambda = compute_grating_spacing(freq_MHz)
    val = lam / (2 * Lambda)
    if abs(val) > 1:
        return None
    return float(np.arcsin(val))


def compute_all_physics(freq, amp, lambda_nm, regime):
    orders = list(range(-3, 4))
    Lambda = compute_grating_spacing(freq)
    v = compute_modulation_index(amp, lambda_nm)
    Q = compute_Q_parameter(lambda_nm, freq)
    intensities = compute_bessel_intensities(v, orders)
    angles = compute_diffraction_angles(lambda_nm, freq, orders)
    bragg_angle = compute_bragg_angle(lambda_nm, freq)
    return {
        "orders": orders,
        "Lambda": Lambda,
        "v": v,
        "Q": Q,
        "intensities": intensities,
        "angles": angles,
        "bragg_angle": bragg_angle
    }
